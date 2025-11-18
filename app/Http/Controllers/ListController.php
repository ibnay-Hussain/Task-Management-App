<?php

namespace App\Http\Controllers;

use App\Http\Requests\Lists\CreateListRequest;
use App\Http\Requests\Lists\UpdateListRequest;
use App\Models\TaskList;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ListController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $taskList = TaskList::all();
        return Inertia::render('list/Index', [
            'Lists' => $taskList,
            'flash' => [
                'success' => session('success'),
                'error' => session('error')
            ]
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
       
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(CreateListRequest $request)
    {
        $validated = $request->validated();

        TaskList::create([
            ...$validated,
            'user_id' => auth()->id()
        ]);

        return redirect()->route('lists.index')->with('success', 'List created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(TaskList $taskList)
    {
        
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(TaskList $taskList)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateListRequest $request, TaskList $taskList)
    {
        $validated = $request->validated();

        $taskList->update($validated);

        return redirect()->route('lists.index')->with('success', 'List updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(TaskList $list)
    {
        $list->delete();

        return redirect()->route('lists.index')->with('success', 'List deleted successfully.');
    }
}
