<?php

namespace App\Support;

use App\Models\ActivityLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

/**
 * Helper pencatatan activity log.
 *
 * Dipakai oleh semua controller yang melakukan create / update / delete
 * supaya aktivitas SEMUA akun (superadmin, marketing, penjualan, dll)
 * tercatat di tabel activity_logs — tidak bergantung pada permission
 * audit.view milik pelaku.
 *
 * Konvensi payload mengikuti ActivityLogApiController:
 *  - create : old_data = null, new_data = snapshot
 *  - update : old_data = snapshot lama, new_data = snapshot baru
 *  - delete : old_data = snapshot lama, new_data = null
 */
class ActivityLogger
{
    /**
     * Kolom sensitif / teknis yang tidak boleh ikut tersimpan di payload log.
     */
    protected const REDACTED_FIELDS = [
        'password',
        'password_plain',
        'remember_token',
    ];

    /**
     * Catat satu aktivitas ke activity_logs.
     */
    public static function log(
        string $subjectType,
        int $subjectId,
        string $description,
        ?array $oldData = null,
        ?array $newData = null,
        ?int $userId = null,
    ): ?ActivityLog {
        $userId = $userId ?? Auth::id();

        // user_id wajib terisi (FK ke users). Kalau tidak ada user login, lewati.
        if (! $userId) {
            return null;
        }

        return ActivityLog::create([
            'user_id' => $userId,
            'user_name' => Auth::user()?->name,
            'subject_type' => $subjectType,
            'subject_id' => $subjectId,
            'description' => mb_substr($description, 0, 255),
            'old_data' => $oldData === null ? null : self::sanitize($oldData),
            'new_data' => $newData === null ? null : self::sanitize($newData),
        ]);
    }

    /**
     * Ambil snapshot atribut model untuk disimpan di log.
     */
    public static function snapshot(Model $model): array
    {
        return self::sanitize($model->toArray());
    }

    /**
     * Buang kolom sensitif dari payload.
     */
    protected static function sanitize(array $data): array
    {
        return array_diff_key($data, array_flip(self::REDACTED_FIELDS));
    }
}
