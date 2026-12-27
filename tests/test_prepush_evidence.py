import importlib.util
import json
from pathlib import Path
import subprocess
import tempfile
import time
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('evidence', Path(__file__).parents[1]/'scripts/prepush-evidence.py')
e = importlib.util.module_from_spec(spec)
spec.loader.exec_module(e)


class EvidenceTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        manifest = patch.object(e, 'pin_manifest', return_value='pinned.json')
        self.pin = manifest.start()
        self.addCleanup(manifest.stop)
        self.path = Path(tmp.name)/'receipt'
        self.inputs = dict(head='candidate', tree='tree', inputs=['lock'], runtime='runtime',
                           published=dict.fromkeys(e.POINTERS, 4))

    def test_prepare_runs_real_batch_and_only_reuses_exact_pass(self):
        with patch.object(e, 'snapshot', return_value=self.inputs) as snapshot, patch.object(e.subprocess, 'run') as command:
            e.run(self.path, True)
            self.assertEqual(command.call_args.args[0], ['sh', e.BATCH])
            self.assertTrue(command.call_args.kwargs['check'])
            e.run(self.path, False)
            self.assertEqual(command.call_count, 1)
            for key in self.inputs:
                snapshot.return_value = dict(self.inputs, **{key: dict.fromkeys(e.POINTERS, 8) if key == 'published' else 'changed'})
                command.reset_mock()
                e.run(self.path, False)
                command.assert_called_once()
            snapshot.return_value = None
            command.reset_mock()
            e.run(self.path, False)
            command.assert_called_once()

    def test_publication_during_a_pass_requires_live_validation(self):
        changed = dict(self.inputs, published=dict.fromkeys(e.POINTERS, 5))
        with patch.object(e, 'snapshot', side_effect=[self.inputs, changed]), patch.object(e.subprocess, 'run') as command:
            e.run(self.path, True)
            self.assertEqual(self.pin.call_args.args[1], 4)
            self.assertEqual(command.call_args.kwargs['env']['DATA_ASSET_LOCK'], 'pinned.json')
        self.assertFalse(self.path.exists())

    def test_failed_or_racing_prepare_cannot_leave_evidence(self):
        self.path.write_text('old')
        with patch.object(e, 'snapshot', return_value=self.inputs), patch.object(e.subprocess, 'run', side_effect=subprocess.CalledProcessError(1,'validation')):
            with self.assertRaises(subprocess.CalledProcessError):
                e.run(self.path, True)
        self.assertFalse(self.path.exists())
        with patch.object(e, 'snapshot', side_effect=[self.inputs,None]), patch.object(e.subprocess, 'run'):
            with self.assertRaises(RuntimeError):
                e.run(self.path, True)
        self.assertFalse(self.path.exists())

    def test_corrupt_expired_and_untrusted_receipts_miss(self):
        self.path.write_text('{')
        self.path.chmod(0o600)
        self.assertFalse(e.matches(self.path, self.inputs))
        for passed, age, mode in [(False,0,0o600),(True,86401,0o600),(True,0,0o644),(True,-30,0o600)]:
            self.path.write_text(json.dumps(dict(inputs=self.inputs,passed=passed,finished=time.time()-age)))
            self.path.chmod(mode)
            self.assertFalse(e.matches(self.path, self.inputs))

    def test_local_overrides_disable_reuse(self):
        with patch.object(e, 'output', return_value='!! data/local'):
            self.assertIsNone(e.fingerprint())
        with patch.object(e, 'output', return_value=''), patch.dict(e.os.environ, DATA_ASSET_LOCK='local'):
            self.assertIsNone(e.fingerprint())

    def test_gate_order_and_complete_batch(self):
        hook = Path('.githooks/pre-push').read_text()
        self.assertLess(hook.index('prepush-evidence.py check'), hook.index('build-admission.py register'))
        batch = Path(e.BATCH).read_text()
        for name in ['validate:european-politics','validate:accountability','validate:invariants',
                     'validate:glossary','validate:reports-index','validate-site.mjs','tests/api/*.spec.mjs']:
            self.assertIn(name, batch)
        self.assertNotIn('build-admission', batch)
