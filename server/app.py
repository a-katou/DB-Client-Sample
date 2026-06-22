from fastapi import FastAPI
import uvicorn
from starlette.middleware.cors import CORSMiddleware

app = FastAPI()
# CORSを回避するために追加（今回の肝）
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,   # 追記により追加
    allow_methods=["*"],      # 追記により追加
    allow_headers=["*"]       # 追記により追加
)

@app.get("/")
async def root():
    return "It works!"

@app.post("/databases")
async def databases():
    return ['production_db', 'staging_db', 'analyzing_schema']

@app.post("/tables")
async def tables(data: dict):
    result: list = []
    if (data['database'] == 'production_db'):
        result = [
            { 'table': 'staff_master', 'columns': ['id', 'name', 'role', 'age'] },
            { 'table': 'user_logs', 'columns': ['log_id', 'user_id', 'action', 'device', 'created_at'] },
            { 'table': 'order_details', 'columns': ['order_id', 'product_name', 'price', 'quantity'] }
        ]
    elif (data['database'] == 'staging_db'):
        result = [
            { 'table': 'staff_backup', 'columns': ['id', 'name', 'role', 'age', 'backed_up_at'] },
            { 'table': 'test_dummy_records', 'columns': ['dummy_id', 'title', 'status'] }
        ]
    else:
        result = [
            { 'table': 'summary_monthly', 'columns': ['year_month', 'total_sales', 'target_ratio'] },
            { 'table': 'kpi_report_data', 'columns': ['report_id', 'kpi_name', 'score'] }
        ]
    return result

@app.post("/select")
async def select(data: dict):
    raw_records = []

    if data['target_table'] in ("staff_master", "staff_backup"):
        roles = ["エンジニア", "デザイナー", "マネージャー", "人事"]
        raw_records = [
            {
                "id": str(i + 1),
                "name": f"スタッフ {chr(65 + (i % 26))}-{i + 1}",
                "role": roles[i % len(roles)],
                "age": str(22 + (i % 30))
            }
            for i in range(120)
        ]

    elif data['target_table'] == "user_logs":
        raw_records = [
            {
                "log_id": f"LOG-{1000 + i}",
                "user_id": f"USR-{500 + (i % 5)}",
                "action": "LOGIN" if i % 2 == 0 else "CLICK_BUTTON",
                "device": "PC" if i % 3 == 0 else "Mobile",
                "created_at": f"2026-06-{str(1 + (i % 20)).zfill(2)}"
            }
            for i in range(150)
        ]

    elif data['target_table'] == "order_details":
        raw_records = [
            {
                "order_id": f"ORD-{5000 + i}",
                "product_name": f"商品アイテム {chr(88 + (i % 3))}",
                "price": str(1000 + (i * 250)),
                "quantity": str(1 + (i % 5))
            }
            for i in range(110)
        ]

    else:
        raw_records = [
            {
                "id": str(i + 1),
                "title": f"データレコード タイトル {i + 1}",
                "status": "有効" if i % 2 == 0 else "無効"
            }
            for i in range(45)
        ]

    return raw_records

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="debug")