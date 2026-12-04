import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {Readable} from 'node:stream';

const APK_PATH = process.env.APK_PATH ?? '/shared/client.apk';

export const dynamic = 'force-dynamic';

export async function GET() {
    let size: number;
    try {
        size = (await stat(APK_PATH)).size;
    } catch {
        return new Response('APK not available yet', {status: 404});
    }
    const body = Readable.toWeb(createReadStream(APK_PATH)) as ReadableStream<Uint8Array>;
    return new Response(body, {
        headers: {
            'Content-Type': 'application/vnd.android.package-archive',
            'Content-Length': String(size),
            'Content-Disposition': 'attachment; filename="client.apk"',
        },
    });
}
