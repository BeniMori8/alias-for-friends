import type { Command, Snapshot } from '../../multiplayer/protocol';

export interface RoomProps {
    room: Snapshot;
    busy: boolean;
    send: (command: Command) => void;
}
