<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Support\ActivityLogger;
use Illuminate\Http\Request;

class CustomerApiController extends Controller
{
    public function index()
    {
        $customers = Customer::with(['creator', 'updater'])->orderBy('id', 'asc')->get();

        return response()->json([
            'data' => $customers
        ]);
    }

    public function destroy($id)
    {
        $customer = Customer::findOrFail($id);

        ActivityLogger::log(
            'Customer',
            $customer->id,
            'Menghapus data Customer: ' . $customer->name,
            ActivityLogger::snapshot($customer),
            null,
        );

        $customer->delete();

        return response()->json([
            'message' => 'Customer berhasil dihapus'
        ]);
    }
}


