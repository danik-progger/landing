import { get, issueSignedToken, presignUrl } from '@vercel/blob';

const installers = {
  android: { channel: 'android', file: 'Calendar-Android.apk' },
  macos: { channel: 'desktop', file: 'Calendar-macOS-arm64.dmg' },
  windows: { channel: 'desktop', file: 'Calendar-Windows-x64.exe' },
  linux: { channel: 'desktop', file: 'Calendar-Linux-amd64.deb' },
};
const headers = { 'Cache-Control': 'no-store' };

export default {
  async fetch(request) {
    if (request.method !== 'GET') {
      return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET' } });
    }

    const params = new URL(request.url).searchParams;
    const platform = params.get('platform');
    if (platform !== null && !Object.hasOwn(installers, platform)) {
      return new Response(null, { status: 404, headers });
    }

    const installer = installers[platform];
    const channel = installer?.channel ?? params.get('channel');
    if (channel !== 'android' && channel !== 'desktop') {
      return new Response(null, { status: 404, headers });
    }

    try {
      const manifest = await get(`calendar/latest/${channel}.json`, { access: 'private' });
      if (!manifest || manifest.statusCode !== 200) {
        return new Response(null, { status: 404, headers });
      }

      const { version } = await new Response(manifest.stream).json();
      if (typeof version !== 'string' || !/^\d{1,20}-\d{1,20}$/.test(version)) {
        return new Response(null, { status: 502, headers });
      }

      if (!installer) {
        const links = Object.fromEntries(
          Object.entries(installers)
            .filter(([, entry]) => entry.channel === channel)
            .map(([name]) => [name, `/downloads/${name}`]),
        );
        return Response.json(links, { headers });
      }

      const pathname = `calendar/${channel}/${version}/${installer.file}`;
      const validUntil = Date.now() + 5 * 60 * 1000;
      const token = await issueSignedToken({ pathname, operations: ['get'], validUntil });
      const { presignedUrl } = await presignUrl(token, { operation: 'get', pathname, access: 'private', validUntil });
      const download = new URL(presignedUrl);
      download.searchParams.set('download', '1');
      return new Response(null, { status: 302, headers: { ...headers, Location: download.href } });
    } catch (error) {
      console.error('Calendar release lookup failed', error.name);
      return new Response(null, { status: 502, headers });
    }
  },
};
