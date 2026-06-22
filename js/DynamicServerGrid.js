// --------------------------------------------------
// 【完全版】動的カラム・3状態ソート・追加読込対応グリッド
// --------------------------------------------------
class DynamicServerGrid {
    constructor({ tableId, wrapperId, statusId, titleId, queryBuilderInstance, perPage = 25 }) {
        this.table = document.getElementById(tableId);
        this.wrapper = document.getElementById(wrapperId);
        this.statusEl = document.getElementById(statusId);
        this.titleEl = document.getElementById(titleId);
        this.headerContainer = document.getElementById('tableHeaderContainer');
        this.bodyContainer = document.getElementById('tableBodyContainer');
        this.queryBuilder = queryBuilderInstance;
        this.perPage = perPage;

        this.currentFields = []; 
        this.allFetchedData = [];  // サーバーから取得した全生データ（ソート解除時の基準）
        this.displayData = [];     // 現在ソート状態が適用されたデータ全体のクローン
        
        this.thWidths = {};        // カラムごとの幅キャッシュ
        this.loadedCount = 0;      // 現在表示（レンダリング）済みの件数
        this.isLoadingMore = false;

        // ソート状態管理
        this.sortBy = null;
        this.sortOrder = null;     // 'asc' -> 'desc' -> null (ソート解除)

        this.initScrollEvent();
    }

    // スクロールによる追加読込イベントの定義
    initScrollEvent() {
        this.wrapper.addEventListener('scroll', () => {
            if (this.allFetchedData.length === 0 || this.isLoadingMore) return;
            
            const scrollTop = this.wrapper.scrollTop;
            const scrollHeight = this.wrapper.scrollHeight;
            const clientHeight = this.wrapper.clientHeight;

            // 底面から20px手前に到達したら追加読み込みを実施
            if (scrollTop + clientHeight >= scrollHeight - 20) {
                if (this.loadedCount < this.displayData.length) {
                    this.loadMoreChunks();
                }
            }
        });
    }

    // クエリ実行
    async executeQuery() {
        if (!AppState.selectedTable) {
            alert("左側のツリーからターゲットとするテーブル（📄マーク）を選択してください。");
            return;
        }

        this.statusEl.textContent = 'データをサーバーから取得中...';
        this.bodyContainer.innerHTML = '';
        this.headerContainer.innerHTML = '';
        
        const searchConditionJSON = {
            table: AppState.selectedTable,
            conditions: this.queryBuilder.getConditionsJSON()
        };

        try {
            const responseDataList = await ServerAPI.fetchTableGridData(searchConditionJSON);
            this.allFetchedData = responseDataList;
            this.displayData = [...responseDataList]; // 初期状態の複製

            this.titleEl.textContent = `Result: ${AppState.selectedTable} (${responseDataList.length} 件)`;

            if (responseDataList.length === 0) {
                this.statusEl.textContent = '該当するデータがありませんでした。';
                return;
            }

            // フィールド定義および初期幅設定
            this.currentFields = Object.keys(responseDataList[0]);
            this.currentFields.forEach(field => {
                if (!this.thWidths[field]) {
                    this.thWidths[field] = (field === 'name' || field === 'product_name' || field === 'created_at') ? '200px' : '100px';
                }
            });

            // 各種状態の初期化
            this.sortBy = null;
            this.sortOrder = null;
            this.loadedCount = 0;

            // 初回レンダリング（ヘッダー構築 ＋ 最初の25件表示）
            this.renderGridStructure();
            this.loadMoreChunks(); 

        } catch (error) {
            console.error(error);
            this.statusEl.textContent = 'データの取得・描画中にエラーが発生しました。';
        }
    }

    // 構造とヘッダーのレンダリング
    renderGridStructure() {
        this.buildDynamicHeader();
        this.enableResizableColumns();
        this.enableReorderColumns();
    }

    buildDynamicHeader() {
        this.headerContainer.innerHTML = '';
        const tr = document.createElement('div');
        tr.className = 'flex-tr';

        this.currentFields.forEach(field => {
            const th = document.createElement('div');
            th.className = 'flex-th';
            th.dataset.field = field;
            th.style.width = this.thWidths[field];
            th.textContent = field;
            th.draggable = true;

            // ソートステータスクラス反映
            if (field === this.sortBy && this.sortOrder) {
                th.classList.add(this.sortOrder === 'asc' ? 'sort-asc' : 'sort-desc');
            }

            th.addEventListener('click', (e) => {
                if (e.target.classList.contains('resizer')) return;
                this.toggleSort(field);
            });

            tr.appendChild(th);
        });

        this.headerContainer.appendChild(tr);
    }

    // 【機能復活】追加読み込み（チャンク描画）処理
    loadMoreChunks() {
        this.isLoadingMore = true;
        this.statusEl.textContent = '追加データを描画中...';

        const start = this.loadedCount;
        const end = Math.min(start + this.perPage, this.displayData.length);
        
        const ths = this.headerContainer.querySelectorAll('.flex-th');
        const currentWidths = Array.from(ths).map(th => th.style.width);

        for (let i = start; i < end; i++) {
            const item = this.displayData[i];
            const tr = document.createElement('div');
            tr.className = 'flex-tr';

            this.currentFields.forEach((field, idx) => {
                const td = document.createElement('div');
                td.className = 'flex-td';
                td.style.width = currentWidths[idx] || this.thWidths[field];
                td.textContent = item[field] !== undefined ? item[field] : '';
                tr.appendChild(td);
            });

            this.bodyContainer.appendChild(tr);
        }

        this.loadedCount = end;
        this.isLoadingMore = false;

        // ステータス表示更新
        if (this.loadedCount >= this.displayData.length) {
            this.statusEl.textContent = `すべてのデータ (${this.displayData.length} 件) を読み込みました。`;
        } else {
            this.statusEl.textContent = `スクロールしてさらに読み込む (${this.loadedCount} / ${this.displayData.length} 件表示中)`;
        }
    }

    // 【機能復活】ソート3クリック目解除対応トグル
    toggleSort(field) {
        if (this.sortBy !== field) {
            // 別カラムをクリックした場合は昇順からスタート
            this.sortBy = field;
            this.sortOrder = 'asc';
        } else {
            // 同一カラムの場合は 昇順 -> 降順 -> 解除
            if (this.sortOrder === 'asc') {
                this.sortOrder = 'desc';
            } else if (this.sortOrder === 'desc') {
                this.sortOrder = null;
                this.sortBy = null; // ソート解除
            }
        }

        // ソートロジックの実行
        if (this.sortOrder === null) {
            // 3クリック目：ソート解除（取得当初の順序に戻す）
            this.displayData = [...this.allFetchedData];
        } else {
            // 1, 2クリック目：ソート実行
            this.displayData.sort((a, b) => {
                let valA = a[field];
                let valB = b[field];
                
                let numA = Number(valA), numB = Number(valB);
                if (!isNaN(numA) && !isNaN(numB)) {
                    return this.sortOrder === 'asc' ? numA - numB : numB - numA;
                }
                valA = String(valA).toLowerCase();
                valB = String(valB).toLowerCase();
                if (valA < valB) return this.sortOrder === 'asc' ? -1 : 1;
                if (valA > valB) return this.sortOrder === 'asc' ? 1 : -1;
                return 0;
            });
        }

        // 描画状態をリセットして、先頭から再レンダリング
        this.bodyContainer.innerHTML = '';
        this.loadedCount = 0;
        
        this.buildDynamicHeader(); // ヘッダー矢印インジケーターを再描画
        this.enableResizableColumns();
        this.enableReorderColumns();
        
        this.loadMoreChunks(); // 最初の25件を再ロード
        this.wrapper.scrollTop = 0; // スクロールを最上部にリセット
    }

    // 列幅調整機能
    enableResizableColumns() {
        const ths = this.headerContainer.querySelectorAll('.flex-th');
        ths.forEach(th => {
            const resizer = document.createElement('div');
            resizer.className = 'resizer';
            th.appendChild(resizer);

            resizer.addEventListener('mousedown', (e) => {
                e.preventDefault(); e.stopPropagation();
                resizer.classList.add('resizing');
                
                ths.forEach(el => { el.style.width = `${el.getBoundingClientRect().width}px`; });

                const field = th.dataset.field;
                const startWidth = th.getBoundingClientRect().width;
                const startX = e.pageX;

                const onMouseMove = (moveEvent) => {
                    const deltaX = moveEvent.pageX - startX;
                    const newWidth = startWidth + deltaX;
                    if (newWidth > 50) {
                        const widthStr = `${newWidth}px`;
                        th.style.width = widthStr;
                        this.thWidths[field] = widthStr;
                        this.syncBodyColumnWidths();
                    }
                };
                const onMouseUp = () => {
                    resizer.classList.remove('resizing');
                    document.removeEventListener('mousemove', onMouseMove);
                    document.removeEventListener('mouseup', onMouseUp);
                };
                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', onMouseUp);
            });
        });
    }

    syncBodyColumnWidths() {
        const rows = this.bodyContainer.querySelectorAll('.flex-tr');
        rows.forEach(row => {
            const tds = row.querySelectorAll('.flex-td');
            this.currentFields.forEach((field, idx) => {
                if (tds[idx]) tds[idx].style.width = this.thWidths[field];
            });
        });
    }

    // 列入れ替え機能
    enableReorderColumns() {
        const ths = this.headerContainer.querySelectorAll('.flex-th');
        let draggedField = null;

        ths.forEach(th => {
            th.addEventListener('dragstart', (e) => {
                draggedField = th.dataset.field;
                th.classList.add('is-dragging');
                e.dataTransfer.effectAllowed = 'move';
            });

            th.addEventListener('dragover', (e) => {
                if (e.preventDefault) e.preventDefault(); 
                if (th.dataset.field !== draggedField) {
                    th.classList.add('drag-over');
                }
                return false;
            });

            th.addEventListener('dragleave', () => {
                th.classList.remove('drag-over');
            });

            th.addEventListener('drop', (e) => {
                if (e.stopPropagation) e.stopPropagation();
                th.classList.remove('drag-over');
                
                const targetField = th.dataset.field;
                if (draggedField && draggedField !== targetField) {
                    const fromIdx = this.currentFields.indexOf(draggedField);
                    const toIdx = this.currentFields.indexOf(targetField);
                    
                    this.currentFields.splice(fromIdx, 1);
                    this.currentFields.splice(toIdx, 0, draggedField);
                    
                    // 現在表示されているデータ配列の並び順に基づいて、DOMを一発で再同期
                    this.bodyContainer.innerHTML = '';
                    const savedLoadedCount = this.loadedCount;
                    this.loadedCount = 0;

                    this.buildDynamicHeader();
                    this.enableResizableColumns();
                    this.enableReorderColumns();

                    // 現在までロードしていた件数分を再描画
                    while(this.loadedCount < savedLoadedCount) {
                        this.loadMoreChunks();
                    }
                }
                return false;
            });

            th.addEventListener('dragend', () => {
                th.classList.remove('is-dragging');
                ths.forEach(el => el.classList.remove('drag-over'));
            });
        });
    }
}
