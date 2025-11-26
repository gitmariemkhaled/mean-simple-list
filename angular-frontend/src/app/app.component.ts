// src/app/app.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // ✨ استيراد CommonModule
import { RouterOutlet } from '@angular/router';
import { Item, ItemService } from './item'; // استيراد الخدمة

@Component({
  selector: 'app-root',
  standalone: true, // تأكد من وجود هذه العلامة
  imports: [RouterOutlet, CommonModule], // ✅ إضافة CommonModule
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'MEAN Stack Simple List';
  items: Item[] = [];

  constructor(private itemService: ItemService) { }

  ngOnInit(): void {
    this.fetchItems();
  }

  fetchItems(): void {
    this.itemService.getItems().subscribe({
      next: (data) => {
        this.items = data;
        console.log('Data fetched successfully:', data);
      },
      error: (err) => {
        console.error('Error fetching items:', err);
      }
    });
  }
}
