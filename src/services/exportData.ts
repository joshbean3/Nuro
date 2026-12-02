import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { exportAll } from '@/data/settings';

/** Writes all user data to a JSON file and opens the share sheet. Journals never leave unless here. */
export async function shareExport(): Promise<void> {
  const file = new File(Paths.cache, `nuro-export-${Date.now()}.json`);
  file.create({ overwrite: true });
  file.write(JSON.stringify({ exportedAt: new Date().toISOString(), data: exportAll() }, null, 2));
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: 'Export Nuro data',
    });
  }
}
