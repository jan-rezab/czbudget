import { StaticAssets, AssetError } from './static-assets.mjs';

// Separate, atomically switched UK manifest. Never serve a processing object.
const assets = new StaticAssets({
  lockPath: null, localRoot: null,
  lockObject: 'static-assets/uk-councils/current.json',
});
const root = '/data/international-municipalities/uk-councils/';
export async function ukCouncils(params, store = assets) {
  const keys = [...params.keys()];
  const index = keys.length === 0;
  const code = params.get('code'), month = params.get('month');
  const part = params.get('part'), release = params.get('release');
  if (!index && (keys.length !== 4 || !/^[ENSW][0-9]{8}$/.test(code)
      || !/^20[1-9][0-9]-(0[1-9]|1[0-2])$/.test(month) || !/^(0|[1-9][0-9]{0,3})$/.test(part)
      || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(release))) {
    throw new AssetError(400, 'invalid_council_request');
  }
  try {
    const doc = await store.readJSON(root + (index ? 'index.json' : `${release}/${code}/${month}/${part}.json`));
    if (index ? !doc.release || !Array.isArray(doc.councils)
        : doc.code !== code || doc.month !== month || doc.release !== release || doc.part !== Number(part)
          || !Array.isArray(doc.rows) || doc.rows.length > 5000) {
      throw new AssetError(502, 'council_release_mismatch');
    }
    return doc;
  } catch (error) {
    // The code may precede the first independent publication.
    if (index && error.code === 'asset_lock_failed') return { available: false };
    throw error;
  }
}
