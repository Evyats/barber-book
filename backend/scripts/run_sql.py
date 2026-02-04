import os
import sys

import psycopg2


def main() -> int:
    sql_path = os.environ.get("SQL_FILE", os.path.join(os.path.dirname(__file__), "command.sql"))
    if not os.path.exists(sql_path):
        print(f"SQL file not found: {sql_path}")
        return 1

    database_url = os.environ.get(
        "DATABASE_URL",
        "postgresql://barber:barber@localhost:5432/barberbook",
    )

    with open(sql_path, "r", encoding="utf-8") as handle:
        sql = handle.read().strip()

    if not sql:
        print("SQL file is empty. Add commands and rerun.")
        return 1

    try:
        conn = psycopg2.connect(database_url)
        conn.autocommit = True
        with conn.cursor() as cursor:
            cursor.execute(sql)
        print("SQL executed successfully.")
        return 0
    except Exception as exc:
        print(f"SQL execution failed: {exc}")
        return 1
    finally:
        try:
            conn.close()
        except Exception:
            pass


if __name__ == "__main__":
    raise SystemExit(main())
