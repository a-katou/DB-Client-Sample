// =========================================================================
// 【仕様適合】サーバー通信用API管理クラス
// =========================================================================
class ServerAPI {
    static async fetchDatabases() {
        return new Promise(resolve => {
            fetch('http://localhost:8000/databases', {
                method: 'POST'
            })
            .then(response => resolve(response.json()));
        });
    }

    static async fetchTablesAndColumns(database) {
        return new Promise(resolve => {
            fetch('http://localhost:8000/tables', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({database: database})
            })
            .then(response => {
                resolve(response.json());
            });
        });
    }

    static async fetchTableGridData(queryConditionJSON) {
        // console.log("サーバーに送信された検索条件JSON:", JSON.stringify(queryConditionJSON, null, 2));
        return new Promise(resolve => {
            fetch('http://localhost:8000/select', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({target_table: queryConditionJSON.table})
            })
            .then(response => {
                resolve(response.json());
            });
        });
    }
}
