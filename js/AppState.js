// --------------------------------------------------
// グローバルアプリケーション状態マネージャー
// --------------------------------------------------
class AppState {
    static selectedTable = "";
    static selectedColumns = [];

    static updateSelectedTable(tableName, columnsArray) {
        this.selectedTable = tableName;
        this.selectedColumns = columnsArray;

        document.getElementById('currentTableLabel').textContent = `Filter Rules (テーブル: ${tableName})`;

        const datalist = document.getElementById('columnSuggestions');
        datalist.innerHTML = "";
        columnsArray.forEach(col => {
            const opt = document.createElement('option');
            opt.value = col;
            datalist.appendChild(opt);
        });
    }
}
