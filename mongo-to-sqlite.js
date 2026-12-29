// mongo-to-sqlite.js
const { MongoClient } = require("mongodb");
const sqlite3 = require("sqlite3").verbose();

const MONGO_URI = "mongodb+srv://myportfoliosite:s6xcecQysE6CaPoT@alldata.xbzhutd.mongodb.net";
const client = new MongoClient(MONGO_URI);

async function main() {
    const dbSqlite = new sqlite3.Database("./output.db");

    await client.connect();
    // Helper to promisify db.run
    function runAsync(db, sql) {
        return new Promise((resolve, reject) => {
            db.run(sql, function(err) {
                if (err) reject(err);
                else resolve();
            });
        });
    }

    // Helper to quote identifiers (table/column names)
    function quoteId(id) {
        return '"' + id.replace(/"/g, '""') + '"';
    }

    // Get all databases
    const adminDb = client.db().admin();
    const dbs = (await adminDb.listDatabases()).databases;

    for (const dbInfo of dbs) {
        const dbName = dbInfo.name;
        // Skip system databases if you want (optional):
        if (["admin", "local", "config"].includes(dbName)) continue;

        const mongoDb = client.db(dbName);
        const collections = await mongoDb.listCollections().toArray();

        for (const col of collections) {
            const colName = col.name;
            const data = await mongoDb.collection(colName).find().toArray();
            if (data.length === 0) continue;

            const keys = Object.keys(data[0]);
            // Prefix table name with db name for uniqueness
            const tableName = `${dbName}__${colName}`;
            const quotedTable = quoteId(tableName);
            const quotedKeys = keys.map(quoteId);
            const createStmt = `CREATE TABLE IF NOT EXISTS ${quotedTable} (${quotedKeys.map(k => `${k} TEXT`).join(", ")})`;
            await runAsync(dbSqlite, createStmt);

            const insertStmt = dbSqlite.prepare(
                `INSERT INTO ${quotedTable} (${quotedKeys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`
            );

            for (const doc of data) {
                const values = keys.map(k => JSON.stringify(doc[k] ?? null));
                insertStmt.run(values);
            }

            insertStmt.finalize();
            console.log(`✔ Imported ${dbName}.${colName}`);
        }
    }

    dbSqlite.close();
    await client.close();
}

main().catch(console.error);
