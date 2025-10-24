import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { SQLiteDatabase, SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <SQLiteProvider databaseName="tasks3.db" onInit={migrateDbIfNeeded}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="task" options={{ headerShown: false }} />
        <Stack.Screen 
          name="modal" 
          options={{ 
            headerShown: false,
            presentation: 'modal'
          }} 
        />
      </Stack>
      </SQLiteProvider>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}


async function migrateDbIfNeeded(db: SQLiteDatabase) {
  const DATABASE_VERSION = 2;
  let { user_version: currentDbVersion } = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  if (currentDbVersion >= DATABASE_VERSION) {
    return;
  }
  if (currentDbVersion === 0) {
    await db.execAsync(`
PRAGMA journal_mode = 'wal';
CREATE TABLE tasks (
    id INTEGER PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    completed INTEGER NOT NULL,
    priority TEXT,
    category TEXT
);
CREATE TABLE users (
    id INTEGER PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    avatar TEXT,
    greeting TEXT
);
`);
    await db.execAsync(`
    INSERT INTO tasks (title, completed, priority, category)
    VALUES 
    ('To check email', 1, 'high', 'Work'),
    ('UI task web page', 1, 'medium', 'Development'),
    ('Learn javascript basic', 1, 'medium', 'Learning'),
    ('Learn HTML Advance', 1, 'medium', 'Learning'),
    ('Medical App UI', 0, 'high', 'Design'),
    ('Learn Java', 1, 'medium', 'Learning');
  `);
  await db.runAsync('INSERT INTO users (name, avatar, greeting) VALUES (?, ?, ?)', 'John Doe', 'https://example.com/avatar.jpg', 'Hello, John Doe!');
  currentDbVersion = 1;
  
  if (currentDbVersion >= 1) {
  // Kiểm tra user có tồn tại chưa
  const existing = await db.getFirstAsync(
    'SELECT COUNT(*) as count FROM users WHERE name = ?',
    'Alice'
  );

  if (existing.count === 0) {
    await db.runAsync(
      'INSERT INTO users (name, avatar, greeting) VALUES (?, ?, ?)',
      'Star',
      'https://scontent.fsgn5-15.fna.fbcdn.net/v/t39.30808-6/383172321_1522837575141911_5488137973004724445_n.jpg?_nc_cat=111&ccb=1-7&_nc_sid=6ee11a&_nc_ohc=YQyEIQbLyFUQ7kNvwG-hQ1r&_nc_oc=Adl_qKC8wko1XjrGG9IBHVW_1D3-otHxdwXtoyq-XIvxji6NdPj7tJgtikKxGy5hiKo&_nc_zt=23&_nc_ht=scontent.fsgn5-15.fna&_nc_gid=HbtGqFdeg0tb7OdDdYo1Gg&oh=00_AffT8XX6pkIEqx2BuW4OqRWKlgnJ8L7TRTSDSQGOyvX32A&oe=6900D36E',
      'Hello, Star!'
    );
    console.log('✅ Added new user: Star');
  }
}
  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
}
