import importlib.util
import json
import gzip
import hashlib
import os
from pathlib import Path
import tempfile
import unittest


def module(name):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).resolve().parents[1] / 'scripts' / (name + '.py'))
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


assets = module('prepare-runtime-assets')
runtime = module('stage-runtime')


class RuntimeAssetsTest(unittest.TestCase):
    def test_pack_is_deterministic_and_offsets_recover_exact_bytes(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            for group in assets.PREFIXES:
                directory = root / 'data' / group
                directory.mkdir(parents=True)
                (directory / 'index.json').write_bytes(b'{"ok":true}\n')
                (directory / 'shard.json.gz').write_bytes(b'\x1f\x8b\x00\xff')
                if group == 'industry':
                    (directory / 'archive-manifest.json').write_text('[]')
            first = assets.pack(root, root / 'one')
            self.assertEqual(first, assets.pack(root, root / 'two'))
            for url, item in first['files'].items():
                packed = (root / 'one' / first['packs'][item['pack']]['file']).read_bytes()
                self.assertEqual(packed[item['offset']:item['offset'] + item['size']], (root / url[1:]).read_bytes())
            (root / 'data/isred/unsafe').symlink_to(root / 'data/isred/index.json')
            with self.assertRaises(ValueError):
                assets.pack(root, root / 'bad')

    def test_industry_json_alias_uses_only_verified_compressed_representation(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            for group in assets.PREFIXES:
                directory = root / 'data' / group
                directory.mkdir(parents=True)
                (directory / 'index.json').write_text('{}')
            raw = b'{"values":[1,2,3]}\n'
            compressed = gzip.compress(raw, mtime=0)
            industry = root / 'data/industry'
            (industry / 'CZE.json').write_bytes(raw)
            (industry / 'CZE.json.gz').write_bytes(compressed)
            (industry / 'archive-manifest.json').write_text(json.dumps([{'file': 'CZE.json', 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()}]))
            lock = assets.pack(root, root / 'packed')
            alias = lock['files']['/data/industry/CZE.json']
            stored = lock['files']['/data/industry/CZE.json.gz']
            self.assertEqual(alias['offset'], stored['offset'])
            self.assertEqual(alias['size'], len(compressed))
            self.assertEqual(alias['raw_size'], len(raw))
            self.assertEqual(alias['raw_sha256'], hashlib.sha256(raw).hexdigest())

    def test_cloud_verification_rejects_wrong_or_encoded_objects(self):
        descriptor = {'size': 7, 'md5': 'expected', 'crc32c': 'expected-crc', 'key': 'object'}
        valid = {'size': '7', 'md5Hash': 'expected', 'crc32c': 'expected-crc', 'generation': '123'}
        self.assertEqual(assets.verify_remote(descriptor, valid), '123')
        composite = {key: value for key, value in valid.items() if key != 'md5Hash'}
        self.assertEqual(assets.verify_remote(descriptor, composite), '123')
        for change in [{'size': '8'}, {'md5Hash': 'other'}, {'crc32c': 'wrong'}, {'contentEncoding': 'gzip'}, {'generation': None}]:
            with self.assertRaises(ValueError):
                assets.verify_remote(descriptor, {**valid, **change})

    def test_runtime_surface_excludes_build_and_offloaded_files(self):
        for value in ['data/countries/cze/providers.v1.json', 'data/public-entities/CZE.v1.csv.gz',
                      'data/economy/manifest.v1.json', 'data/international-municipalities/index.v1.json', 'data/czech-sfdi-tables/a.json',
                      'data/monitor-grants/paid-facts.ndjson.gz', 'data/registry/source-provenance/sources-001.json.gz',
                      'data/international-municipalities.v1.json', 'data/municipal-snapshot.v1.json', 'data/municipal-history-directory.v1.json',
                      'data/cze-medicine-reimbursements.v1.json', 'data/cze-school-funding-2026.v1.json', 'data/czech-consolidated-accounts.v1.json',
                      'data/czech-sfdi-financing.v1.json', 'data/pensions-today.v1.json', 'data/methodology-sources.v1.json',
                      'data/eu-budget-flows.v1.json', 'data/sovereign-benchmark-slim.v1.json',
                      'data/czech-municipal-budget-map.v1.json']:
            self.assertFalse(runtime.included(Path(value)), value)
        for value in ['data/isred/a.json', 'data/industrial-intelligence/index.json', 'data/paq/index.json', 'data/trade/automotive-monthly.v1.json', 'data/municipal-budget-codebook.v1.json', 'data/.query.json', '.public-serving-build/current.json', 'scripts/tool.js', 'content/stories/draft.html', 'content/stories/catalog.mjs', 'pipeline/raw.csv', 'tests/a.js', 'data/entities/00000001.json', 'cz/municipalities/praha/index.html', 'municipalities/finland/example/index.html', 'data/example 2.json']:
            self.assertFalse(runtime.included(Path(value)), value)
        for value in ['data/registry/countries.v1.json', 'data/registry/run-log.v1.json', 'data/registry/source-provenance.v1.json',
                      'data/registry/municipal-entities/CZE.v1.json', 'data/cze-school-funding-2026-summary.v1.json', 'data/czech-monitor-grants.v1.json', 'data/municipal-benchmarks/fin.json', 'municipalities/france/profile/index.html', 'cityvizor/index.html', 'lib/money-flow-model.mjs', 'process/log/index.html', 'stories/index.html', 'stories/example/index.html', 'stories/feed.xml', 'stories/vendor/d3-7.9.0.min.js', 'studio/data-in-one-place/index.html', 'global-nav.js', 'explore/index.html', 'explore/trade/index.html', 'explore/government-finances/index.html']:
            self.assertTrue(runtime.included(Path(value)), value)

    def test_staged_image_has_only_runtime_files_and_pinned_locks(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            for relative in ['index.html', 'server/index.mjs', 'server/start.sh', 'nginx.conf.template', 'Dockerfile.slim', 'data/cityvizor-current.v1.json', '.public-serving-build/current.json', 'data/isred/large.json', '.cityvizor-serving/large.json', 'data/compact.json', 'process/log/index.html']:
                target = root / relative
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text('{}')
            lock = root / 'lock.json'; lock.write_text('{}')
            inventory = runtime.stage(root, root / '.runtime-image', lock)
            self.assertIn('public/data/compact.json', inventory)
            self.assertIn('public/process/log/index.html', inventory)
            self.assertIn('server/data-assets-lock.json', inventory)
            self.assertNotIn('server/municipal-pointer.json', inventory)
            self.assertNotIn('server/cityvizor-pointer.json', inventory)
            self.assertNotIn('public/data/isred/large.json', inventory)
            self.assertNotIn('public/.cityvizor-serving/large.json', inventory)

    def test_staging_content_versions_registered_adapters_without_mutating_source(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            for relative, content in {
                'chart-components.json': json.dumps({'release': {'content_versioned_adapters': ['example.js']}}),
                'example.js': 'window.example=true;\n',
                'index.html': '<script src="/example.js?v=old"></script>',
            }.items():
                target = root / relative; target.parent.mkdir(parents=True, exist_ok=True); target.write_text(content)
            output = root / 'staged'; (output / 'public').mkdir(parents=True)
            source = root / 'index.html'; os.link(source, output / 'public/index.html')
            inventory = {'public/index.html': source.stat().st_size}
            versions = runtime.version_runtime_references(root, output, inventory)
            digest = hashlib.sha256((root / 'example.js').read_bytes()).hexdigest()
            self.assertEqual(versions['example.js'], digest)
            self.assertIn('example.js?v=' + digest, (output / 'public/index.html').read_text())
            self.assertIn('example.js?v=old', source.read_text())
            self.assertIn('asset-versions.json', inventory)

    def test_versioning_leaves_longer_names_that_contain_an_adapter_name(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / 'chart-components.json').write_text(
                json.dumps({'release': {'content_versioned_adapters': ['trade.js']}}))
            (root / 'trade.js').write_text('1;\n')
            public = root / 'staged/public'
            public.mkdir(parents=True)
            kept = ('<script src="/energy-trade.js?v=own"></script><script src="/energy.trade.js"></script>'
                    '<script src="/trade.js-map"></script>')
            (public / 'index.html').write_text(kept + '<script src="../trade.js?v=old"></script><script src="trade.js"></script>')
            runtime.version_runtime_references(root, root / 'staged', {})
            version = 'trade.js?v=' + hashlib.sha256(b'1;\n').hexdigest()
            self.assertEqual((public / 'index.html').read_text(),
                             kept + f'<script src="../{version}"></script><script src="{version}"></script>')


if __name__ == '__main__':
    unittest.main()
