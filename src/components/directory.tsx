import styles from './directory.module.css';
import { NuqsAdapter } from 'nuqs/adapters/react';
import DirectoryFilters from './directory/filters';
import DirectoryTable from './directory/table';
import { useDirectoryFilters, useDirectoryResults } from './directory/use-directory';
function DirectoryList() {
  const filters = useDirectoryFilters();
  const results = useDirectoryResults(filters);
  return (
    <section className={styles.directory} id="udbydere" aria-labelledby="directory-title">
      <h2 id="directory-title">Alle udbydere</h2>
      <DirectoryFilters filters={filters} count={results.filtered.length} />
      <DirectoryTable filters={filters} results={results} />
    </section>
  );
}

export default function Directory() {
  return (
    <NuqsAdapter>
      <DirectoryList />
    </NuqsAdapter>
  );
}
