import { rejectPausedWrite } from "@/lib/pausedParticipation";

export const GET = rejectPausedWrite;
export const POST = rejectPausedWrite;
export const PUT = rejectPausedWrite;
export const PATCH = rejectPausedWrite;
export const DELETE = rejectPausedWrite;
