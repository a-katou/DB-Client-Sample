// --------------------------------------------------
// 非同期ツリーマネージャー
// --------------------------------------------------
class AsyncTreeManager {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.init();
    }

    async init() {
        const databases = await ServerAPI.fetchDatabases();
        this.renderDatabases(databases);
    }

    renderDatabases(databases) {
        this.container.innerHTML = '';
        
        databases.forEach(db => {
            const dbNode = document.createElement('div');
            dbNode.className = 'tree-db-node';

            const header = document.createElement('div');
            header.className = 'tree-db-header';

            const toggleIcon = document.createElement('span');
            toggleIcon.className = 'tree-toggle-icon';
            toggleIcon.textContent = '▶';

            const textSpan = document.createElement('span');
            textSpan.className = 'tree-node-text';
            textSpan.textContent = `📁 ${db}`;

            header.appendChild(toggleIcon);
            header.appendChild(textSpan);

            const tablesContainer = document.createElement('div');
            tablesContainer.className = 'tree-tables-container';

            const toggleDB = async () => {
                const isOpen = dbNode.classList.contains('is-open');
                if (!isOpen) {
                    dbNode.classList.add('is-open');
                    tablesContainer.innerHTML = '<div class="tree-loading">テーブル情報取得中...</div>';
                    const tableInfos = await ServerAPI.fetchTablesAndColumns(db);
                    this.renderTablesAndColumns(tablesContainer, tableInfos);
                } else {
                    dbNode.classList.remove('is-open');
                }
            };

            toggleIcon.addEventListener('click', toggleDB);
            textSpan.addEventListener('click', toggleDB);

            dbNode.appendChild(header);
            dbNode.appendChild(tablesContainer);
            this.container.appendChild(dbNode);
        });
    }

    renderTablesAndColumns(container, tableInfos) {
        container.innerHTML = '';
        
        tableInfos.forEach(info => {
            const tableNode = document.createElement('div');
            tableNode.className = 'tree-table-node';

            const tHeader = document.createElement('div');
            tHeader.className = 'tree-table-header';

            const toggleIcon = document.createElement('span');
            toggleIcon.className = 'tree-toggle-icon';
            toggleIcon.textContent = '▶';

            const textSpan = document.createElement('span');
            textSpan.className = 'tree-node-text';
            textSpan.textContent = `📄 ${info.table}`;

            tHeader.appendChild(toggleIcon);
            tHeader.appendChild(textSpan);

            const columnsContainer = document.createElement('div');
            columnsContainer.className = 'tree-columns-container';

            info.columns.forEach(col => {
                const colItem = document.createElement('div');
                colItem.className = 'tree-column-item';
                colItem.textContent = ` ├ 🔹 ${col}`;
                columnsContainer.appendChild(colItem);
            });

            toggleIcon.addEventListener('click', (e) => {
                e.stopPropagation();
                const isTOpen = tableNode.classList.contains('is-open');
                if (!isTOpen) {
                    tableNode.classList.add('is-open');
                } else {
                    tableNode.classList.remove('is-open');
                }
            });

            textSpan.addEventListener('click', (e) => {
                e.stopPropagation();
                AppState.updateSelectedTable(info.table, info.columns);
            });

            tableNode.appendChild(tHeader);
            tableNode.appendChild(columnsContainer);
            container.appendChild(tableNode);
        });
    }
}
