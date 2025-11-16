package ray.shopbackend.util;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.concurrent.TimeUnit;

@Component
public class RedisLockUtil {

    @Autowired
    private StringRedisTemplate redisTemplate;

    // Lua 腳本：確保釋放鎖的 'get' 和 'del' 是原子操作
    private static final String RELEASE_LOCK_SCRIPT =
            "if redis.call('get', KEYS[1]) == ARGV[1] then " +
                    "return redis.call('del', KEYS[1]) " +
                    "else " +
                    "return 0 " +
                    "end";

    /**
     * 嘗試獲取鎖 (使用 SETNX + EXPIRE 原子操作)
     *
     * @param lockKey    鎖的 key
     * @param lockValue  鎖的值 (通常是 UUID，用於標識誰加的鎖)
     * @param expireTime 過期時間(秒)
     * @return 是否成功獲取鎖
     */
    public boolean tryLock(String lockKey, String lockValue, long expireTime) {
        try {
            Boolean result = redisTemplate.opsForValue().setIfAbsent(
                    lockKey,
                    lockValue,
                    expireTime,
                    TimeUnit.SECONDS
            );
            return Boolean.TRUE.equals(result);
        } catch (Exception e) {
            // Redis 服務異常
            return false;
        }
    }

    /**
     * 釋放鎖 (使用 Lua 腳本保證原子性)
     *
     * @param lockKey   鎖的 key
     * @param lockValue 鎖的值 (必須和加鎖時的值一樣)
     * @return 是否成功釋放鎖
     */
    public boolean releaseLock(String lockKey, String lockValue) {
        try {
            DefaultRedisScript<Long> redisScript = new DefaultRedisScript<>(
                    RELEASE_LOCK_SCRIPT,
                    Long.class
            );

            Long result = redisTemplate.execute(
                    redisScript,
                    Collections.singletonList(lockKey),
                    lockValue
            );

            // 1L = 釋放成功; 0L = 鎖不存在或 lockValue 不匹配
            return Long.valueOf(1L).equals(result);
        } catch (Exception e) {
            // Redis 服務異常
            return false;
        }
    }
}
