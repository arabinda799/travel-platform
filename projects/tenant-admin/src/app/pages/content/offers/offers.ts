import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  TemplateRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import {
  PageContainerComponent,
  DataTableComponent,
  ButtonComponent,
  FormModalComponent,
  TextFieldComponent,
  SelectFieldComponent,
  FileUploadFieldComponent,
  SwitchFieldComponent,
  FilterSidebarComponent,
  StatusModalComponent,
  ConfirmDialogComponent,
  StatusBadgeComponent,
  TableActionComponent,
  TableColumn,
  STATUS_OPTIONS,
  ThumbImageComponent,
} from 'admin-core';
import { OfferCategory, OfferItem, OfferService } from './offer.service';

@Component({
  selector: 'app-offers',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    PageContainerComponent,
    DataTableComponent,
    ButtonComponent,
    FormModalComponent,
    TextFieldComponent,
    SelectFieldComponent,
    FileUploadFieldComponent,
    SwitchFieldComponent,
    FilterSidebarComponent,
    StatusModalComponent,
    ConfirmDialogComponent,
    StatusBadgeComponent,
    TableActionComponent,
    ThumbImageComponent,
  ],
  templateUrl: './offers.html',
  styleUrl: './offers.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OffersComponent implements OnInit {
  private readonly offerService = inject(OfferService);
  private readonly messageService = inject(MessageService);
  private readonly destroyRef = inject(DestroyRef);

  readonly offers = this.offerService.offers;
  readonly loading = this.offerService.loading;
  readonly isSaving = signal<boolean>(false);
  readonly searchQuery = signal<string>('');
  readonly selectedOffers = signal<OfferItem[]>([]);

  readonly filterVisible = signal<boolean>(false);
  readonly selectedCategoryFilter = signal<string | null>(null);
  readonly appliedCategoryFilter = signal<string | null>(null);
  readonly selectedStatusFilter = signal<string | null>(null);
  readonly appliedStatusFilter = signal<string | null>(null);

  readonly modalVisible = signal<boolean>(false);
  readonly isEditing = signal<boolean>(false);
  readonly editingId = signal<string | null>(null);
  readonly statusModalVisible = signal<boolean>(false);
  readonly confirmDeleteVisible = signal<boolean>(false);
  readonly itemToDelete = signal<OfferItem | null>(null);
  readonly formImageFileName = signal<string>('');

  readonly categoryOptions = [
    { label: 'Hotel', value: 'HOTEL' },
    { label: 'Flight', value: 'FLIGHT' },
    { label: 'Visa', value: 'VISA' },
    { label: 'Booking', value: 'BOOKING' },
  ];

  readonly statusOptions = STATUS_OPTIONS;

  readonly form = new FormGroup({
    title: new FormControl('', Validators.required),
    subtitle: new FormControl(''),
    category: new FormControl<OfferCategory>('HOTEL', Validators.required),
    couponCode: new FormControl(''),
    validUntil: new FormControl(''),
    imageUrl: new FormControl(''),
    sortOrder: new FormControl('0'),
    status: new FormControl<'Active' | 'Inactive'>('Active', Validators.required),
    isTrending: new FormControl(false),
  });

  readonly imageTpl = viewChild<TemplateRef<any>>('imageTpl');
  readonly titleTpl = viewChild<TemplateRef<any>>('titleTpl');
  readonly categoryTpl = viewChild<TemplateRef<any>>('categoryTpl');
  readonly couponTpl = viewChild<TemplateRef<any>>('couponTpl');
  readonly statusTpl = viewChild<TemplateRef<any>>('statusTpl');
  readonly actionsTpl = viewChild<TemplateRef<any>>('actionsTpl');

  readonly columns = computed<TableColumn[]>(() => [
    { field: 'imageUrl', header: 'Banner', width: '7.5rem', bodyTemplate: this.imageTpl() },
    { field: 'title', header: 'Offer Details', sortable: true, bodyTemplate: this.titleTpl() },
    { field: 'category', header: 'Type', width: '8rem', sortable: true, bodyTemplate: this.categoryTpl() },
    { field: 'couponCode', header: 'Coupon Code', width: '10rem', bodyTemplate: this.couponTpl() },
    { field: 'validUntil', header: 'Valid Until', width: '9rem' },
    { field: 'sortOrder', header: 'Order', width: '6rem', sortable: true },
    { field: 'status', header: 'Status', width: '8rem', sortable: true, bodyTemplate: this.statusTpl() },
    { field: 'actions', header: 'Actions', width: '7rem', bodyTemplate: this.actionsTpl() },
  ]);

  readonly activeFilterCount = computed(() => {
    let count = 0;
    if (this.appliedCategoryFilter()) count++;
    if (this.appliedStatusFilter()) count++;
    return count;
  });

  readonly filteredOffers = computed(() => {
    let list = this.offers();
    const q = this.searchQuery().toLowerCase().trim();
    if (q) {
      list = list.filter(
        (o) =>
          o.title?.toLowerCase().includes(q) ||
          o.subtitle?.toLowerCase().includes(q) ||
          o.couponCode?.toLowerCase().includes(q) ||
          o.category?.toLowerCase().includes(q),
      );
    }
    const cat = this.appliedCategoryFilter();
    if (cat) {
      list = list.filter((o) => o.category === cat);
    }
    const st = this.appliedStatusFilter();
    if (st) {
      list = list.filter((o) => o.status === st);
    }
    return list;
  });

  ngOnInit(): void {
    this.offerService.load();
  }

  onSearch(query: string): void {
    this.searchQuery.set(query);
  }

  applyFilters(): void {
    this.appliedCategoryFilter.set(this.selectedCategoryFilter());
    this.appliedStatusFilter.set(this.selectedStatusFilter());
    this.filterVisible.set(false);
  }

  resetFilters(): void {
    this.selectedCategoryFilter.set(null);
    this.selectedStatusFilter.set(null);
    this.appliedCategoryFilter.set(null);
    this.appliedStatusFilter.set(null);
    this.filterVisible.set(false);
  }

  openAddModal(): void {
    this.isEditing.set(false);
    this.editingId.set(null);
    this.formImageFileName.set('');
    this.form.reset({
      title: '',
      subtitle: '',
      category: 'HOTEL',
      couponCode: '',
      validUntil: '',
      imageUrl: '',
      sortOrder: String(this.offers().length + 1),
      status: 'Active',
      isTrending: false,
    });
    this.modalVisible.set(true);
  }

  openEditModal(offer: OfferItem): void {
    this.isEditing.set(true);
    this.editingId.set(offer.id);
    this.formImageFileName.set(offer.imageUrl ? offer.imageUrl.split('/').pop() || 'offer.jpg' : '');
    this.form.patchValue({
      title: offer.title || '',
      subtitle: offer.subtitle || '',
      category: offer.category || 'HOTEL',
      couponCode: offer.couponCode || '',
      validUntil: offer.validUntil || '',
      imageUrl: offer.imageUrl || '',
      sortOrder: String(offer.sortOrder ?? 0),
      status: offer.status || 'Active',
      isTrending: Boolean(offer.isTrending),
    });
    this.modalVisible.set(true);
  }

  onSaveOffer(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const v = this.form.getRawValue();
    const payload: Partial<OfferItem> = {
      title: (v.title || '').trim(),
      subtitle: (v.subtitle || '').trim(),
      category: (v.category || 'HOTEL') as OfferCategory,
      couponCode: (v.couponCode || '').trim().toUpperCase(),
      validUntil: (v.validUntil || '').trim(),
      imageUrl: (v.imageUrl || '').trim(),
      sortOrder: Number(v.sortOrder) || 0,
      status: (v.status || 'Active') as 'Active' | 'Inactive',
      isTrending: Boolean(v.isTrending),
    };

    this.isSaving.set(true);
    const id = this.editingId();
    const req$ = id ? this.offerService.update(id, payload) : this.offerService.create(payload);

    req$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.modalVisible.set(false);
        this.messageService.add({
          severity: 'success',
          summary: id ? 'Offer Updated' : 'Offer Created',
          detail: `"${payload.title}" has been ${id ? 'updated' : 'created'}.`,
        });
      },
      error: (err) => {
        this.isSaving.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Save Failed',
          detail: err?.error?.message || 'Could not save offer.',
        });
      },
    });
  }

  confirmDelete(offer: OfferItem): void {
    this.itemToDelete.set(offer);
    this.confirmDeleteVisible.set(true);
  }

  confirmBulkDelete(): void {
    if (!this.selectedOffers().length) return;
    this.itemToDelete.set(null);
    this.confirmDeleteVisible.set(true);
  }

  onConfirmDelete(): void {
    const single = this.itemToDelete();
    if (single) {
      this.offerService.delete(single.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => {
          this.confirmDeleteVisible.set(false);
          this.messageService.add({
            severity: 'success',
            summary: 'Deleted',
            detail: `Offer "${single.title}" deleted.`,
          });
        },
      });
    } else {
      const ids = this.selectedOffers().map((o) => o.id);
      this.offerService.bulkDelete(ids).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => {
          this.selectedOffers.set([]);
          this.confirmDeleteVisible.set(false);
          this.messageService.add({
            severity: 'success',
            summary: 'Deleted',
            detail: `${ids.length} offer(s) deleted.`,
          });
        },
      });
    }
  }

  openBulkStatusModal(): void {
    if (!this.selectedOffers().length) return;
    this.statusModalVisible.set(true);
  }

  onBulkStatusConfirm(newStatus: string): void {
    const ids = this.selectedOffers().map((o) => o.id);
    const status = (newStatus === 'Active' ? 'Active' : 'Inactive') as 'Active' | 'Inactive';
    this.offerService.bulkUpdateStatus(ids, status).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.selectedOffers.set([]);
        this.statusModalVisible.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Status Updated',
          detail: `${ids.length} offer(s) set to ${status}.`,
        });
      },
    });
  }
}
