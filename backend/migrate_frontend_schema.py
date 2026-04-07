from dotenv import load_dotenv
import os
import pymysql

load_dotenv()

DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_PORT = int(os.getenv('DB_PORT', '3306'))
DB_USER = os.getenv('DB_USER', 'root')
DB_PASSWORD = os.getenv('DB_PASSWORD', '1234')
DB_NAME = os.getenv('DB_NAME', 'nexstay')


def column_exists(cursor, table_name, column_name):
    cursor.execute(
        """
        SELECT COUNT(*)
        FROM information_schema.columns
        WHERE table_schema = %s AND table_name = %s AND column_name = %s
        """,
        (DB_NAME, table_name, column_name),
    )
    return cursor.fetchone()[0] > 0


def execute(cursor, statement):
    print(f"Executing: {statement}")
    cursor.execute(statement)


def migrate():
    connection = pymysql.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME,
        autocommit=True,
    )

    try:
        with connection.cursor() as cursor:
            execute(cursor, "SET FOREIGN_KEY_CHECKS = 0")

            if not column_exists(cursor, 'customer', 'name'):
                execute(cursor, "ALTER TABLE customer ADD COLUMN name VARCHAR(100) AFTER customer_id")
                if column_exists(cursor, 'customer', 'first_name') and column_exists(cursor, 'customer', 'last_name'):
                    execute(
                        cursor,
                        """
                        UPDATE customer
                        SET name = TRIM(CONCAT(COALESCE(first_name, ''), ' ', COALESCE(last_name, '')))
                        WHERE name IS NULL OR name = ''
                        """,
                    )
            else:
                if column_exists(cursor, 'customer', 'first_name') and column_exists(cursor, 'customer', 'last_name'):
                    execute(
                        cursor,
                        """
                        UPDATE customer
                        SET name = TRIM(CONCAT(COALESCE(first_name, ''), ' ', COALESCE(last_name, '')))
                        WHERE name IS NULL OR name = ''
                        """,
                    )

            for old_column in ['first_name', 'last_name', 'id_type', 'id_number', 'city', 'state', 'zip_code', 'country', 'updated_at']:
                if column_exists(cursor, 'customer', old_column):
                    execute(cursor, f"ALTER TABLE customer DROP COLUMN {old_column}")

            if column_exists(cursor, 'room', 'status'):
                execute(cursor, "ALTER TABLE room MODIFY COLUMN status VARCHAR(20) NOT NULL DEFAULT 'available'")
                execute(cursor, "UPDATE room SET status = 'booked' WHERE status = 'occupied'")

            for old_column in ['capacity', 'description', 'updated_at']:
                if column_exists(cursor, 'room', old_column):
                    execute(cursor, f"ALTER TABLE room DROP COLUMN {old_column}")

            if column_exists(cursor, 'booking', 'total_amount') and not column_exists(cursor, 'booking', 'total_charge'):
                execute(cursor, "ALTER TABLE booking CHANGE COLUMN total_amount total_charge DECIMAL(10,2)")
            elif not column_exists(cursor, 'booking', 'total_charge'):
                execute(cursor, "ALTER TABLE booking ADD COLUMN total_charge DECIMAL(10,2) AFTER check_out_date")

            if column_exists(cursor, 'booking', 'status'):
                execute(cursor, "ALTER TABLE booking MODIFY COLUMN status VARCHAR(20) DEFAULT 'active'")

            for old_column in ['number_of_guests', 'total_amount', 'notes', 'updated_at']:
                if column_exists(cursor, 'booking', old_column):
                    execute(cursor, f"ALTER TABLE booking DROP COLUMN {old_column}")

            if column_exists(cursor, 'payment', 'payment_status') and not column_exists(cursor, 'payment', 'status'):
                execute(cursor, "ALTER TABLE payment CHANGE COLUMN payment_status status VARCHAR(20) DEFAULT 'completed'")
            elif not column_exists(cursor, 'payment', 'status'):
                execute(cursor, "ALTER TABLE payment ADD COLUMN status VARCHAR(20) DEFAULT 'completed'")

            if column_exists(cursor, 'payment', 'payment_method'):
                execute(cursor, "ALTER TABLE payment MODIFY COLUMN payment_method VARCHAR(50) NOT NULL")
                execute(
                    cursor,
                    """
                    UPDATE payment
                    SET payment_method = CASE LOWER(payment_method)
                        WHEN 'cash' THEN 'Cash'
                        WHEN 'card' THEN 'Card'
                        WHEN 'cheque' THEN 'Check'
                        WHEN 'check' THEN 'Check'
                        WHEN 'online' THEN 'Bank Transfer'
                        ELSE payment_method
                    END
                    """,
                )

            if not column_exists(cursor, 'payment', 'payment_date'):
                execute(cursor, "ALTER TABLE payment ADD COLUMN payment_date DATE AFTER amount")
            execute(cursor, "UPDATE payment SET payment_date = CURDATE() WHERE payment_date IS NULL")
            execute(cursor, "ALTER TABLE payment MODIFY COLUMN payment_date DATE NOT NULL")

            for old_column in ['transaction_id', 'notes', 'updated_at']:
                if column_exists(cursor, 'payment', old_column):
                    execute(cursor, f"ALTER TABLE payment DROP COLUMN {old_column}")

            if column_exists(cursor, 'service', 'service_cost') and not column_exists(cursor, 'service', 'cost'):
                execute(cursor, "ALTER TABLE service CHANGE COLUMN service_cost cost DECIMAL(10,2)")
            elif not column_exists(cursor, 'service', 'cost'):
                execute(cursor, "ALTER TABLE service ADD COLUMN cost DECIMAL(10,2) AFTER service_name")

            if column_exists(cursor, 'service', 'service_description') and not column_exists(cursor, 'service', 'description'):
                execute(cursor, "ALTER TABLE service CHANGE COLUMN service_description description TEXT")
            elif not column_exists(cursor, 'service', 'description'):
                execute(cursor, "ALTER TABLE service ADD COLUMN description TEXT AFTER cost")

            for old_column in ['status', 'updated_at']:
                if column_exists(cursor, 'service', old_column):
                    execute(cursor, f"ALTER TABLE service DROP COLUMN {old_column}")

            if not column_exists(cursor, 'staff', 'name'):
                execute(cursor, "ALTER TABLE staff ADD COLUMN name VARCHAR(100) AFTER staff_id")
            if not column_exists(cursor, 'staff', 'position'):
                execute(cursor, "ALTER TABLE staff ADD COLUMN position VARCHAR(50) AFTER name")
            if column_exists(cursor, 'staff', 'first_name') and column_exists(cursor, 'staff', 'last_name'):
                execute(
                    cursor,
                    """
                    UPDATE staff
                    SET name = TRIM(CONCAT(COALESCE(first_name, ''), ' ', COALESCE(last_name, '')))
                    WHERE name IS NULL OR name = ''
                    """,
                )
            if column_exists(cursor, 'staff', 'role'):
                execute(
                    cursor,
                    """
                    UPDATE staff
                    SET position = role
                    WHERE position IS NULL OR position = ''
                    """,
                )
            if column_exists(cursor, 'staff', 'hire_date'):
                execute(cursor, "ALTER TABLE staff MODIFY COLUMN hire_date DATE NULL")

            if column_exists(cursor, 'staff', 'role'):
                execute(cursor, "ALTER TABLE staff DROP INDEX idx_staff_role")

            for old_column in ['first_name', 'last_name', 'role', 'department', 'status', 'address', 'city', 'state', 'updated_at']:
                if column_exists(cursor, 'staff', old_column):
                    execute(cursor, f"ALTER TABLE staff DROP COLUMN {old_column}")

            # Frontend expects salary and hire_date to always be present.
            execute(cursor, "UPDATE staff SET salary = 0 WHERE salary IS NULL")
            execute(cursor, "UPDATE staff SET hire_date = CURDATE() WHERE hire_date IS NULL")
            execute(cursor, "ALTER TABLE staff MODIFY COLUMN salary DECIMAL(10,2) NOT NULL DEFAULT 0")
            execute(cursor, "ALTER TABLE staff MODIFY COLUMN hire_date DATE NOT NULL")

            if column_exists(cursor, 'service_usage', 'usage_cost') and not column_exists(cursor, 'service_usage', 'total_cost'):
                execute(cursor, "ALTER TABLE service_usage CHANGE COLUMN usage_cost total_cost DECIMAL(10,2)")
            elif not column_exists(cursor, 'service_usage', 'total_cost'):
                execute(cursor, "ALTER TABLE service_usage ADD COLUMN total_cost DECIMAL(10,2) AFTER quantity")

            for old_column in ['usage_date', 'notes', 'updated_at']:
                if column_exists(cursor, 'service_usage', old_column):
                    execute(cursor, f"ALTER TABLE service_usage DROP COLUMN {old_column}")

            execute(
                cursor,
                """
                UPDATE service_usage su
                JOIN service s ON su.service_id = s.service_id
                SET su.total_cost = (COALESCE(s.cost, 0) * COALESCE(su.quantity, 1))
                WHERE su.total_cost IS NULL
                """,
            )
            execute(cursor, "ALTER TABLE service_usage MODIFY COLUMN total_cost DECIMAL(10,2) NOT NULL")

            execute(cursor, "SET FOREIGN_KEY_CHECKS = 1")

        print('Database aligned to frontend fields successfully.')
    finally:
        connection.close()


if __name__ == '__main__':
    migrate()
