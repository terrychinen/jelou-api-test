export default class IdempotencyKeyManager {
    constructor(pool) {
        this.pool = pool;
    }

    async checkAndSetKey(key, targetType, targetId, expiresInHours = 24) {
        const [existing] = await this.pool.execute('SELECT `key`, response_body, status FROM idempotency_keys WHERE `key` = ?', [key]);

        if (existing.length) {
            const row = existing[0];
            return {
                isDuplicate: true,
                responseBody: row.response_body,
                status: row.status,
            };
        }

         await this.pool.execute(
            `INSERT INTO idempotency_keys (\`key\`, target_type, target_id, status, created_at, expires_at)
             VALUES (?, ?, ?, ?, NOW(), NOW() + INTERVAL ? HOUR)
             ON DUPLICATE KEY UPDATE
                target_type = VALUES(target_type),
                target_id = VALUES(target_id),
                status = VALUES(status),
                created_at = NOW(),
                expires_at = NOW() + INTERVAL ? HOUR`,
            [key, targetType, targetId, 'processing', expiresInHours, expiresInHours],
        );
        return { isDuplicate: false };
    }

    async updateKeyResponse(key, responseBody) {
        await this.pool.execute('UPDATE idempotency_keys SET status = ?, response_body = ? WHERE `key` = ?',
            ['completed', responseBody, key],
        );
    }

    async markKeyAsFailed(key) {
        await this.pool.execute('UPDATE idempotency_keys SET status = ? WHERE `key` = ?', ['failed', key]);
    }
}
