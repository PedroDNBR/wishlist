<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('products', function (Blueprint $table) {
            $table->string('url', 2048)->change();
            $table->string('image_url', 2048)->change();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('profile_picture', 2048)->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('products', function (Blueprint $table) {
            $table->string('url', 255)->change();
            $table->string('image_url', 255)->change();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('profile_picture', 255)->nullable()->change();
        });
    }
};
