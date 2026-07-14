import Dexie, { type Table } from 'dexie'
import type { DailyRecord } from './types'

class MetroHabitDB extends Dexie {
  records!: Table<DailyRecord, string>

  constructor() {
    super('metro-habit-v3')
    this.version(1).stores({
      records: 'date, updatedAt'
    })
  }
}

export const db = new MetroHabitDB()

export async function getRecord(date: string): Promise<DailyRecord> {
  const existing = await db.records.get(date)
  return existing ?? { date, values: {}, note: '', updatedAt: Date.now() }
}

export async function saveRecord(record: DailyRecord): Promise<void> {
  await db.records.put({ ...record, updatedAt: Date.now() })
}

export async function listRecords(): Promise<DailyRecord[]> {
  return db.records.orderBy('date').toArray()
}

export async function clearRecords(): Promise<void> {
  await db.records.clear()
}
