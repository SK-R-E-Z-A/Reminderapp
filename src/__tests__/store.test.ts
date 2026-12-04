import AsyncStorage from '@react-native-async-storage/async-storage';
import { addCategory, deleteCategory, ReminderCategory } from '../lib/store';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

describe('Category CRUD', () => {
  const mockCategories: ReminderCategory[] = [
    { id: 'personal', name: 'Personal', color: '#007AFF', icon: 'person' },
    { id: 'work', name: 'Work', color: '#34C759', icon: 'briefcase' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deletes a category and re-points reminders', async () => {
    // 1. Setup initial state
    (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
      if (key === '@reminderapp:categories') return Promise.resolve(JSON.stringify(mockCategories));
      if (key === '@reminderapp:reminders') return Promise.resolve(JSON.stringify([
        { id: '1', message: 'Work task', category: 'work', time: '10:00', isCompleted: false },
        { id: '2', message: 'Personal task', category: 'personal', time: '11:00', isCompleted: false }
      ]));
      return Promise.resolve(null);
    });

    // 2. Perform deletion
    await deleteCategory('work');

    // 3. Verify persistence: setItem saw the re-pointed state
    const written = (key: string) =>
      (AsyncStorage.setItem as jest.Mock).mock.calls
        .filter(([k]) => k === key)
        .map(([, v]) => JSON.parse(v));

    expect(written('@reminderapp:categories')).toEqual([
      expect.not.arrayContaining([expect.objectContaining({ id: 'work' })])
    ]);
    expect(written('@reminderapp:reminders')[0]).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: '1', category: 'other' }),
      expect.objectContaining({ id: '2', category: 'personal' })
    ]));
  });

  it('adds a new category without duplicating an existing id', async () => {
    (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
      if (key === '@reminderapp:categories') return Promise.resolve(JSON.stringify(mockCategories));
      return Promise.resolve(null);
    });

    await addCategory({ id: 'work', name: 'Work Again', color: '#34C759', icon: 'briefcase' });
    // duplicate id: no write
    expect((AsyncStorage.setItem as jest.Mock).mock.calls.filter(([k]) => k === '@reminderapp:categories')).toHaveLength(0);

    await addCategory({ id: 'fitness', name: 'Fitness', color: '#FF3B30', icon: 'heart' });
    const written = JSON.parse(
      (AsyncStorage.setItem as jest.Mock).mock.calls
        .filter(([k]) => k === '@reminderapp:categories')[0][1]
    );
    expect(written).toEqual(expect.arrayContaining([expect.objectContaining({ id: 'fitness' })]));
    expect(written).toHaveLength(3);
  });
});
