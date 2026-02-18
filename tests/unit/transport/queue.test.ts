import { PayloadQueue } from "../../../src/transport/queue";

describe("PayloadQueue", () => {
  test("enqueues and drains payloads in order", () => {
    const queue = new PayloadQueue();
    queue.enqueue({ sessionId: "s1", turn: { turnNumber: 1, role: "assistant" } });
    queue.enqueue({ sessionId: "s1", turn: { turnNumber: 2, role: "assistant" } });
    const batch = queue.drain();
    expect(batch).toHaveLength(2);
    expect(batch[0].turn.turnNumber).toBe(1);
    expect(batch[1].turn.turnNumber).toBe(2);
  });

  test("drain empties the queue", () => {
    const queue = new PayloadQueue();
    queue.enqueue({ sessionId: "s1", turn: { turnNumber: 1, role: "assistant" } });
    queue.drain();
    expect(queue.isEmpty).toBe(true);
    expect(queue.size).toBe(0);
  });

  test("evicts oldest on capacity overflow", () => {
    const queue = new PayloadQueue(2);
    queue.enqueue({ sessionId: "s1", turn: { turnNumber: 1, role: "assistant" } });
    queue.enqueue({ sessionId: "s1", turn: { turnNumber: 2, role: "assistant" } });
    queue.enqueue({ sessionId: "s1", turn: { turnNumber: 3, role: "assistant" } });
    expect(queue.size).toBe(2);
    const batch = queue.drain();
    expect(batch[0].turn.turnNumber).toBe(2);
  });

  test("reports correct size", () => {
    const queue = new PayloadQueue();
    expect(queue.size).toBe(0);
    queue.enqueue({ sessionId: "s1", turn: { turnNumber: 1, role: "assistant" } });
    expect(queue.size).toBe(1);
  });
});
