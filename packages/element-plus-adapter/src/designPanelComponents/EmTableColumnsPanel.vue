<template>
  <div>
    <el-button @click="openDialog">设置</el-button>
    <el-dialog v-model="dialogVisible" title="字段设置" width="80%">
      <el-table :data="fieldData" style="width: 100%">
        <el-table-column type="index" label="序号" width="50"></el-table-column>
        <el-table-column prop="key" label="键" width="150"></el-table-column>
        <el-table-column prop="prop" label="字段名" width="180">
          <template #default="scope">
            <el-input v-model="scope.row.prop" placeholder="请输入字段名" />
          </template>
        </el-table-column>
        <el-table-column prop="label" label="显示名称" width="180">
          <template #default="scope">
            <el-input v-model="scope.row.label" placeholder="请输入显示名称" />
          </template>
        </el-table-column>
        <el-table-column prop="width" label="列宽" width="100">
          <template #default="scope">
            <el-input-number
              v-model="scope.row.width"
              :min="0"
              controls-position="right"
              style="width: 100%"
            />
          </template>
        </el-table-column>
        <el-table-column prop="sortable" label="排序" width="80">
          <template #default="scope">
            <el-switch v-model="scope.row.sortable" />
          </template>
        </el-table-column>
        <el-table-column prop="fixed" label="固定列" width="120">
          <template #default="scope">
            <el-select
              v-model="scope.row.fixed"
              placeholder="请选择"
              clearable
              style="width: 100%"
            >
              <el-option label="左固定" value="left"></el-option>
              <el-option label="右固定" value="right"></el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="dict" label="字典" width="120">
          <template #default="scope">
            <el-button size="small" @click="editDictConfig(scope.row)">设置</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="notExport" label="不导出" width="80">
          <template #default="scope">
            <el-switch v-model="scope.row.notExport" />
          </template>
        </el-table-column>
        <el-table-column prop="commonSearch" label="通用查询" width="150">
          <template #default="scope">
            <el-select
              v-model="scope.row.commonSearchType"
              @change="handleCommonSearchTypeChange(scope.row, $event)"
              placeholder="请选择"
              style="width: 100%"
            >
              <el-option label="禁用" value="disabled"></el-option>
              <el-option label="启用" value="enabled"></el-option>
              <el-option label="详细配置" value="detailed"></el-option>
            </el-select>
            <div v-if="isDetailedConfig(scope.row)" style="margin-top: 5px">
              <el-button size="small" @click="editCommonSearchObject(scope.row)">设置</el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="advancedSearch" label="高级查询" width="150">
          <template #default="scope">
            <el-select
              v-model="scope.row.advancedSearchType"
              @change="handleAdvancedSearchTypeChange(scope.row, $event)"
              placeholder="请选择"
              style="width: 100%"
            >
              <el-option label="禁用" value="disabled"></el-option>
              <el-option label="启用" value="enabled"></el-option>
              <el-option label="详细配置" value="detailed"></el-option>
            </el-select>
            <div v-if="isAdvancedDetailedConfig(scope.row)" style="margin-top: 5px">
              <el-button size="small" @click="editAdvancedSearchObject(scope.row)">设置</el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="columnFormat" label="列格式化" width="120">
          <template #default="scope"> 列格式化 </template>
        </el-table-column>
        <el-table-column prop="columnFormat" label="查询控件" width="120">
          <template #default="scope"> 查询控件 </template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="scope">
            <el-button @click="deleteRow(scope.$index)" type="danger" size="small"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addRow">新增字段</el-button>
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirm">确认</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog v-model="commonSearchDialogVisible" title="通用查询配置" width="500px">
      <el-form :model="currentCommonSearch" label-width="auto">
        <el-form-item label="标签">
          <el-input v-model="currentCommonSearch.label" placeholder="请输入标签" />
        </el-form-item>
        <el-form-item label="字段">
          <el-input v-model="currentCommonSearch.field" placeholder="请输入字段" />
        </el-form-item>
        <el-form-item label="操作符">
          <el-select
            v-model="currentCommonSearch.operation"
            placeholder="请选择操作符"
            style="width: 100%"
          >
            <el-option label="等于" value="EQUAL"></el-option>
            <el-option label="不等于" value="NOT_EQUAL"></el-option>
            <el-option label="大于" value="GREAT_THAN"></el-option>
            <el-option label="小于" value="LESS_THAN"></el-option>
            <el-option label="为空" value="IS_NULL"></el-option>
            <el-option label="不为空" value="NOT_NULL"></el-option>
            <el-option label="左模糊匹配" value="LEFT_LIKE"></el-option>
            <el-option label="右模糊匹配" value="RIGHT_LIKE"></el-option>
            <el-option label="大于等于" value="GE"></el-option>
            <el-option label="小于等于" value="LE"></el-option>
            <el-option label="模糊匹配" value="LIKE"></el-option>
            <el-option label="在列表中" value="IN"></el-option>
            <el-option label="不在列表中" value="NOT_IN"></el-option>
            <el-option label="在范围之间" value="BETWEEN"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="commonSearchDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmCommonSearchConfig">确认</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog v-model="advancedSearchDialogVisible" title="高级查询配置" width="500px">
      <el-form :model="currentAdvancedSearch" label-width="auto">
        <el-form-item label="标签">
          <el-input v-model="currentAdvancedSearch.label" placeholder="请输入标签" />
        </el-form-item>
        <el-form-item label="字段">
          <el-input v-model="currentAdvancedSearch.field" placeholder="请输入字段" />
        </el-form-item>
        <el-form-item label="操作符">
          <el-select
            v-model="currentAdvancedSearch.operation"
            placeholder="请选择操作符"
            style="width: 100%"
          >
            <el-option label="等于" value="EQUAL"></el-option>
            <el-option label="不等于" value="NOT_EQUAL"></el-option>
            <el-option label="大于" value="GREAT_THAN"></el-option>
            <el-option label="小于" value="LESS_THAN"></el-option>
            <el-option label="为空" value="IS_NULL"></el-option>
            <el-option label="不为空" value="NOT_NULL"></el-option>
            <el-option label="左模糊匹配" value="LEFT_LIKE"></el-option>
            <el-option label="右模糊匹配" value="RIGHT_LIKE"></el-option>
            <el-option label="大于等于" value="GE"></el-option>
            <el-option label="小于等于" value="LE"></el-option>
            <el-option label="模糊匹配" value="LIKE"></el-option>
            <el-option label="在列表中" value="IN"></el-option>
            <el-option label="不在列表中" value="NOT_IN"></el-option>
            <el-option label="在范围之间" value="BETWEEN"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="类型">
          <el-select
            v-model="currentAdvancedSearch.type"
            placeholder="请选择类型"
            style="width: 100%"
          >
            <el-option label="输入框" value="input"></el-option>
            <el-option label="下拉框" value="select"></el-option>
            <el-option label="多选下拉框" value="multipleSelect"></el-option>
            <el-option label="日期" value="date"></el-option>
            <el-option label="日期范围" value="daterange"></el-option>
            <el-option label="插槽" value="slot"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="值">
          <el-input v-model="currentAdvancedSearch.value" placeholder="请输入值" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="advancedSearchDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmAdvancedSearchConfig">确认</el-button>
        </span>
      </template>
    </el-dialog>
    <el-dialog v-model="dictDialogVisible" title="字典配置" width="600px">
      <el-form :model="currentDictConfig" label-width="auto">
        <el-form-item label="字典数据">
          <el-table :data="currentDictConfig.dict" style="width: 100%" max-height="300">
            <el-table-column prop="label" label="标签">
              <template #default="scope">
                <el-input v-model="scope.row.label" placeholder="请输入标签" />
              </template>
            </el-table-column>
            <el-table-column prop="value" label="值">
              <template #default="scope">
                <el-input v-model="scope.row.value" placeholder="请输入值" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="scope">
                <el-button type="danger" size="small" @click="removeDictItem(scope.$index)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
          <el-button style="margin-top: 10px" @click="addDictItem">新增字典项</el-button>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dictDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmDictConfig">确认</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
import { ref } from "vue";
const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  selectedComponent: {
    type: Object,
    default: () => ({}),
  },
});
const emit = defineEmits(["update:modelValue"]);
const dialogVisible = ref(false);
const fieldData = ref([]);
const commonSearchDialogVisible = ref(false);
const advancedSearchDialogVisible = ref(false);
const dictDialogVisible = ref(false);
const currentEditingRow = ref(null);
const currentCommonSearch = ref({
  label: "",
  field: "",
  operation: "LIKE",
});
const currentAdvancedSearch = ref({
  label: "",
  field: "",
  operation: "LIKE",
  type: "input",
  value: null,
});
const currentDictConfig = ref({
  dict: [],
});
/**
 * 打开设置对话框，初始化字段数据
 */
const openDialog = () => {
  if (props.modelValue && props.modelValue.length > 0) {
    fieldData.value = JSON.parse(JSON.stringify(props.modelValue));
  } else {
    fieldData.value = [];
  }
  dialogVisible.value = true;
};

/**
 * 新增一行字段配置
 */
const addRow = () => {
  fieldData.value.push({
    prop: "",
    label: "",
    width: 120,
    sortable: true,
    fixed: null,
    dict: null,
    notExport: false,
    commonSearch: false,
    advancedSearch: false,
    commonSearchType: "disabled",
    advancedSearchType: "disabled",
  });
};

/**
 * 删除指定索引的字段配置
 * @param {number} index 行索引
 */
const deleteRow = (index) => {
  fieldData.value.splice(index, 1);
};

/**
 * 确认配置，将结果同步到 modelValue
 */
const confirm = () => {
  fieldData.value.forEach((row) => {
    if (row.dict && Array.isArray(row.dict) && row.dict.length === 0) {
      row.dict = null;
    }
  });
  emit("update:modelValue", fieldData.value);
  dialogVisible.value = false;
};

/**
 * 判断是否为通用查询详细配置
 * @param {Object} row 行数据
 * @returns {boolean}
 */
const isDetailedConfig = (row) => typeof row.commonSearch === "object";

/**
 * 判断是否为高级查询详细配置
 * @param {Object} row 行数据
 * @returns {boolean}
 */
const isAdvancedDetailedConfig = (row) => typeof row.advancedSearch === "object";

/**
 * 处理通用查询类型变更
 * @param {Object} row 行数据
 * @param {string} value 选中的类型
 */
const handleCommonSearchTypeChange = (row, value) => {
  if (value === "disabled") {
    row.commonSearch = false;
  } else if (value === "enabled") {
    row.commonSearch = true;
  } else if (value === "detailed") {
    if (typeof row.commonSearch !== "object") {
      row.commonSearch = {
        label: row.label || "",
        field: row.prop || "",
        operation: "LIKE",
      };
    }
  }
};

/**
 * 处理高级查询类型变更
 * @param {Object} row 行数据
 * @param {string} value 选中的类型
 */
const handleAdvancedSearchTypeChange = (row, value) => {
  if (value === "disabled") {
    row.advancedSearch = false;
  } else if (value === "enabled") {
    row.advancedSearch = true;
  } else if (value === "detailed") {
    if (typeof row.advancedSearch !== "object") {
      row.advancedSearch = {
        label: row.label || "",
        field: row.prop || "",
        operation: "LIKE",
        type: "input",
        value: "1",
      };
    }
  }
};

/**
 * 编辑通用查询详细配置
 * @param {Object} row 行数据
 */
const editCommonSearchObject = (row) => {
  currentEditingRow.value = row;
  if (typeof row.commonSearch === "object") {
    currentCommonSearch.value = {
      label: row.commonSearch.label || row.label || "",
      field: row.commonSearch.field || row.prop || "",
      operation: row.commonSearch.operation || "LIKE",
    };
  } else {
    currentCommonSearch.value = {
      label: row.label || "",
      field: row.prop || "",
      operation: "LIKE",
    };
  }
  commonSearchDialogVisible.value = true;
};

/**
 * 编辑高级查询详细配置
 * @param {Object} row 行数据
 */
const editAdvancedSearchObject = (row) => {
  currentEditingRow.value = row;
  if (typeof row.advancedSearch === "object") {
    currentAdvancedSearch.value = {
      label: row.advancedSearch.label || row.label || "",
      field: row.advancedSearch.field || row.prop || "",
      operation: row.advancedSearch.operation || "LIKE",
      type: row.advancedSearch.type || "input",
      value: row.advancedSearch.value || "1",
    };
  } else {
    currentAdvancedSearch.value = {
      label: row.label || "",
      field: row.prop || "",
      operation: "LIKE",
      type: "input",
      value: "1",
    };
  }
  advancedSearchDialogVisible.value = true;
};

/**
 * 确认通用查询配置
 */
const confirmCommonSearchConfig = () => {
  if (currentEditingRow.value) {
    if (typeof currentEditingRow.value.commonSearch !== "object") {
      currentEditingRow.value.commonSearch = {};
    }
    currentEditingRow.value.commonSearch.label = currentCommonSearch.value.label;
    currentEditingRow.value.commonSearch.field = currentCommonSearch.value.field;
    currentEditingRow.value.commonSearch.operation =
      currentCommonSearch.value.operation;
  }
  commonSearchDialogVisible.value = false;
  currentEditingRow.value = null;
};

/**
 * 确认高级查询配置
 */
const confirmAdvancedSearchConfig = () => {
  if (currentEditingRow.value) {
    if (typeof currentEditingRow.value.advancedSearch !== "object") {
      currentEditingRow.value.advancedSearch = {};
    }
    currentEditingRow.value.advancedSearch.label =
      currentAdvancedSearch.value.label;
    currentEditingRow.value.advancedSearch.field =
      currentAdvancedSearch.value.field;
    currentEditingRow.value.advancedSearch.operation =
      currentAdvancedSearch.value.operation;
    currentEditingRow.value.advancedSearch.type = currentAdvancedSearch.value.type;
    currentEditingRow.value.advancedSearch.value =
      currentAdvancedSearch.value.value;
  }
  advancedSearchDialogVisible.value = false;
  currentEditingRow.value = null;
};

/**
 * 编辑字典配置
 * @param {Object} row 行数据
 */
const editDictConfig = (row) => {
  currentEditingRow.value = row;
  if (typeof row.dict === "object") {
    currentDictConfig.value = {
      dict: row.dict || [],
    };
  } else {
    currentDictConfig.value = {
      dict: [],
    };
  }
  dictDialogVisible.value = true;
};

/**
 * 新增字典项
 */
const addDictItem = () => {
  currentDictConfig.value.dict.push({
    label: "",
    value: "",
  });
};

/**
 * 删除字典项
 * @param {number} index 索引
 */
const removeDictItem = (index) => {
  currentDictConfig.value.dict.splice(index, 1);
};

/**
 * 确认字典配置
 */
const confirmDictConfig = () => {
  if (currentEditingRow.value) {
    const filteredDict = currentDictConfig.value.dict.filter(
      (item) => item.label !== "" || item.value !== ""
    );
    currentEditingRow.value.dict = filteredDict.length > 0 ? filteredDict : null;
  }
  dictDialogVisible.value = false;
  currentEditingRow.value = null;
};
</script>
<style scoped>
.el-form-item .el-form-item {
  margin-bottom: 18px;
}
</style>

