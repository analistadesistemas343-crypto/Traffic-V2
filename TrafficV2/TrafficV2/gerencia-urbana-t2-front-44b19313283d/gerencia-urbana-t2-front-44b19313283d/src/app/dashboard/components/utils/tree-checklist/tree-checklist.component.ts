import { Component, OnInit, ViewChild, ElementRef, Output, EventEmitter, Input } from '@angular/core';
import { AdminUserService } from '../../../services/admin-user-role.service';
import { FormGroup } from '@angular/forms';
import { TreeviewItem } from 'ngx-treeview';
import { DxTreeViewComponent } from 'devextreme-angular';
import { categoryActions } from '../../../interfaces/IroleActions.interface';

@Component({
  selector: 'utils-tree-checklist',
  templateUrl: './tree-checklist.component.html',
  styleUrls: ['./tree-checklist.component.css'],
  preserveWhitespaces: true,
})
export class TreeChecklistComponent implements OnInit {


  @ViewChild(DxTreeViewComponent, { static: false }) treeView: DxTreeViewComponent;

  @Input() checkBoxSelected: any;
  @Input() action: string;

  @Output()
  rolesSelectionCategory = new EventEmitter<any>();

  public items: TreeviewItem[];

  public values: number[];

  employees: categoryActions[];

  selectedEmployees: categoryActions[] = [];

  showCheckBoxesModes: string[] = ['normal', 'selectAll', 'none'];

  showCheckBoxesMode: string = this.showCheckBoxesModes[0];

  selectionModes: string[] = ['multiple', 'single'];

  selectionMode: string = this.selectionModes[0];

  selectNodesRecursive = true;

  selectByClick = false;

  isRecursiveDisabled = false;

  isSelectionModeDisabled = false;

  constructor(private readonly adminUserService: AdminUserService) {
  }

  async ngOnInit() {
    if (this.action !== 'edit') {
      this.adminUserService.getAllCategoryWithActions()
      .subscribe(async (category: any) => {
        this.employees = category;
      })
    } else {
      if (this.checkBoxSelected) {
        const [data1, data2, data3] =  this.checkBoxSelected;
        this.employees = this.checkBoxSelected;
      }
    }
  }

  public form: FormGroup;


  treeViewSelectionChanged(e) {
    this.syncSelection(e.component);
  }

  treeViewContentReady(e) {
    this.syncSelection(e.component);
  }

  syncSelection(treeView) {
    const selectedActions = treeView.getSelectedNodes()
      .map((node: any) => node?.parent?.itemData);
    this.rolesSelectionCategory.emit(selectedActions);
  }

  showCheckBoxesModeValueChanged(e) {
    this.showCheckBoxesMode = e.value;
    this.isSelectionModeDisabled = e.value === 'selectAll';
    if (e.value === 'selectAll') {
      this.selectionMode = 'multiple';
      this.isRecursiveDisabled = false;
    }
  }

  selectionModeValueChanged(e) {
    this.selectionMode = e.value;
    this.isRecursiveDisabled = e.value === 'single';
    if (e.value === 'single') {
      this.selectNodesRecursive = false;
      this.treeView.instance.unselectAll();
    }
  }
}
