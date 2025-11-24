import { JournalEntry } from "./mock-data";

export async function fetchEntries(): Promise<JournalEntry[]> {
  const response = await fetch('/api/entries');
  if (!response.ok) {
    throw new Error('Failed to fetch entries');
  }
  return response.json();
}

export async function fetchEntryById(id: string): Promise<JournalEntry> {
  const response = await fetch(`/api/entries/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch entry');
  }
  return response.json();
}
