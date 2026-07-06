<script setup lang="ts">
import { ref, computed } from "vue"
import { useProviderStore } from "@/stores/provider"
import type { ProviderConfig, ProviderType } from "@/types"
import { getRegisteredTypes } from "@/api"
import { generateId } from "@/utils/id"
import { ElMessage } from "element-plus"
import { Plus, Edit, Delete } from "@element-plus/icons-vue"

const providerStore = useProviderStore()

const showAddDialog = ref(false)
const editingId = ref<string | null>(null)

const form = ref({
  type: "deepseek" as ProviderType,
  name: "",
  apiKey: "",
  baseUrl: "",
})

const availableTypes = computed(() => getRegisteredTypes())

const defaultConfigs: Record<ProviderType, { name: string; baseUrl: string }> = {
  deepseek: { name: "DeepSeek", baseUrl: "https://api.deepseek.com/v1" },
  xiaomimimo: { name: "Xiaomimimo", baseUrl: "https://api.xiaomi.com/mimo/v1" },
  openai: { name: "OpenAI", baseUrl: "https://api.openai.com/v1" },
  custom: { name: "自定义", baseUrl: "" },
}

function openAddDialog() {
  editingId.value = null
  form.value = {
    type: "deepseek",
    name: defaultConfigs.deepseek.name,
    apiKey: "",
    baseUrl: defaultConfigs.deepseek.baseUrl,
  }
  showAddDialog.value = true
}

function openEditDialog(provider: ProviderConfig) {
  editingId.value = provider.id
  form.value = {
    type: provider.type,
    name: provider.name,
    apiKey: provider.apiKey,
    baseUrl: provider.baseUrl,
  }
  showAddDialog.value = true
}

function onTypeChange(type: ProviderType) {
  const defaults = defaultConfigs[type]
  form.value.name = defaults.name
  form.value.baseUrl = defaults.baseUrl
}

async function handleSave() {
  if (!form.value.apiKey.trim()) {
    ElMessage.warning("请输入 API Key")
    return
  }
  if (editingId.value) {
    await providerStore.updateProvider(editingId.value, {
      type: form.value.type,
      name: form.value.name,
      apiKey: form.value.apiKey,
      baseUrl: form.value.baseUrl,
    })
    ElMessage.success("更新成功")
  } else {
    const id = generateId()
    await providerStore.addProvider({
      id,
      type: form.value.type,
      name: form.value.name,
      apiKey: form.value.apiKey,
      baseUrl: form.value.baseUrl,
      enabled: true,
    })
    if (providerStore.providers.length === 1) {
      providerStore.setActiveProvider(id)
    }
    ElMessage.success("添加成功")
  }
  showAddDialog.value = false
}

async function handleDelete(id: string) {
  await providerStore.removeProvider(id)
  ElMessage.success("已删除")
}

async function toggleEnabled(provider: ProviderConfig) {
  await providerStore.updateProvider(provider.id, { enabled: !provider.enabled })
}

function maskApiKey(key: string): string {
  if (key.length <= 8) return "****"
  return key.slice(0, 4) + "****" + key.slice(-4)
}
</script>

<template>
  <div class="provider-manager">
    <div v-if="providerStore.providers.length === 0" class="empty-state">
      <el-empty :image-size="80" description="暂无已配置的 Provider">
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon>
          添加 Provider
        </el-button>
      </el-empty>
    </div>

    <div v-else class="provider-list">
      <div
        v-for="provider in providerStore.providers"
        :key="provider.id"
        class="provider-item"
      >
        <div class="provider-info">
          <div class="provider-header">
            <span class="provider-name">{{ provider.name }}</span>
            <el-tag size="small" effect="plain" round>{{ provider.type }}</el-tag>
            <el-tag
              :type="provider.enabled ? 'success' : 'info'"
              effect="plain"
              size="small"
              round
            >
              {{ provider.enabled ? "已启用" : "已禁用" }}
            </el-tag>
          </div>
          <div class="provider-detail">
            <span>API: {{ provider.baseUrl }}</span>
            <span class="detail-sep">|</span>
            <span>Key: {{ maskApiKey(provider.apiKey) }}</span>
          </div>
        </div>
        <div class="provider-actions">
          <el-switch
            :model-value="provider.enabled"
            @change="toggleEnabled(provider)"
          />
          <el-button
            circle
            :icon="Edit"
            size="small"
            @click="openEditDialog(provider)"
          />
          <el-popconfirm title="确定删除?" @confirm="handleDelete(provider.id)">
            <template #reference>
              <el-button
                circle
                :icon="Delete"
                size="small"
                type="danger"
              />
            </template>
          </el-popconfirm>
        </div>
      </div>

      <el-button type="primary" class="add-btn" @click="openAddDialog" round>
        <el-icon><Plus /></el-icon>
        添加 Provider
      </el-button>
    </div>

    <el-dialog
      v-model="showAddDialog"
      :title="editingId ? '编辑 Provider' : '添加 Provider'"
      width="480px"
      :close-on-click-modal="false"
    >
      <el-form :model="form" label-width="80px">
        <el-form-item label="类型">
          <el-select v-model="form.type" :disabled="!!editingId" @change="onTypeChange" style="width:100%">
            <el-option v-for="reg in availableTypes" :key="reg.type" :label="reg.name" :value="reg.type" />
          </el-select>
        </el-form-item>
        <el-form-item label="名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="API Key">
          <el-input v-model="form.apiKey" type="password" show-password placeholder="输入 API Key" />
        </el-form-item>
        <el-form-item label="API 地址">
          <el-input v-model="form.baseUrl" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" :disabled="!form.apiKey.trim()" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
@use "@/styles/variables" as *;
@use "@/styles/mixins" as *;

.provider-manager {
  @include flex-column;
  gap: $spacing-md;
}

.empty-state {
  padding: $spacing-xl 0;
}

.provider-list {
  @include flex-column;
  gap: $spacing-sm;
}

.provider-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $spacing-md;
  border: 1px solid $border-color-base;
  border-radius: $border-radius-base;
  transition: all 0.2s ease;
  gap: $spacing-md;

  &:hover {
    border-color: $color-primary-light;
    box-shadow: $shadow-sm;
  }
}

.provider-info {
  flex: 1;
  min-width: 0;
}

.provider-header {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  margin-bottom: $spacing-xs;
}

.provider-name {
  font-weight: 600;
  font-size: 15px;
  color: $text-color-primary;
}

.provider-detail {
  font-size: 13px;
  color: $text-color-secondary;
  display: flex;
  align-items: center;
  gap: $spacing-xs;
}

.detail-sep {
  color: $border-color-base;
}

.provider-actions {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
  flex-shrink: 0;
}

.add-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: $spacing-xs;
}
</style>
