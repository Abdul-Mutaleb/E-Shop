<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
     protected $fillable = [
        'user_id', 'order_number', 'total_amount', 'status',
        'payment_method', 'payment_status',
        'shipping_name', 'shipping_phone',
        'shipping_address', 'shipping_city', 'notes',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }
}
