<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    public $timestamps = false; // Using only created_at
    protected $fillable = ['user_id', 'user_name', 'subject_type', 'subject_id', 'description', 'old_data', 'new_data', 'created_at'];
    protected $casts = [
        'old_data' => 'array',
        'new_data' => 'array',
        'created_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
