import { NextResponse } from "next/server";
import { getNowPlaying } from "@/app/lib/spotify";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const response = await getNowPlaying();

        // Null means missing credentials; 204 means Spotify is open but nothing is playing
        if (!response || response.status === 204 || response.status >= 400) {
            return NextResponse.json({ isPlaying: false });
        }

        const song = await response.json();

        if (!song.item) {
            return NextResponse.json({ isPlaying: false });
        }

        return NextResponse.json({
            isPlaying: Boolean(song.is_playing),
            title: song.item.name,
            artist: song.item.artists.map((artist: { name: string }) => artist.name).join(", "),
            album: song.item.album.name,
            albumImageUrl: song.item.album.images?.[0]?.url,
            songUrl: song.item.external_urls?.spotify,
            progressMs: song.progress_ms,
            durationMs: song.item.duration_ms,
        });
    } catch {
        return NextResponse.json({ isPlaying: false });
    }
}
