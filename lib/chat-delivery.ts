type Message = { _id: string; roomId: string };
type SendPayload = { roomId: string; content: string; type: string; fileUrl?: string; mentionIds?: string[]; replyTo?: string };
type AcknowledgingSocket = {
  connected: boolean;
  timeout(milliseconds: number): { emitWithAck(event: string, payload: SendPayload): Promise<any> };
};

export async function confirmChatSend<T extends Message>(socket: AcknowledgingSocket, payload: SendPayload): Promise<T> {
  if (!socket.connected) throw new Error('Not connected. Your message was not sent.');
  // Do not retry automatically: older deployments may not have the unique
  // client-message index required to make retries safe.
  const ack = await socket.timeout(15000).emitWithAck('sendMessage', payload);
  if (!ack?.ok || typeof ack.message?._id !== 'string' || ack.message.roomId !== payload.roomId) {
    throw new Error(typeof ack?.message === 'string' ? ack.message : 'The server did not confirm this message.');
  }
  return ack.message;
}

export function mergeChatHistory<T extends Message>(history: T[], live: Iterable<T>): T[] {
  const merged = new Map(history.map(message => [message._id, message]));
  for (const message of live) merged.set(message._id, message);
  return [...merged.values()].sort((a, b) => a._id.localeCompare(b._id));
}
