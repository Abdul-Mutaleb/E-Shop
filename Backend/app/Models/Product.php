<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
   protected $fillable = [
        'category_id', 'name', 'slug', 'description',
        'price', 'sale_price', 'stock', 'image',
        'is_featured', 'is_active',
    ];

    protected $casts = [
        'price'       => 'float',
        'sale_price'  => 'float',
        'is_featured' => 'boolean',
        'is_active'   => 'boolean',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function images()
    {
        return $this->hasMany(ProductImage::class);
    }
    
}
