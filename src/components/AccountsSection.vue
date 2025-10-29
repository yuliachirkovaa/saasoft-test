<script setup lang="ts">
  import { ref, onMounted } from 'vue';
  import { useAccountsStore, type LabelObj } from '@/stores/accounts';
  import { NButton, NH2, NAlert, NIcon, NSpace } from 'naive-ui';
  import { AddCircleOutline, HelpCircleOutline } from '@vicons/ionicons5';
  import AccountForm from './AccountForm.vue';

  export interface AccountLocal {
    id: string;
    labels?: string;
    type: 'LDAP' | 'Локальная' | null;
    login: string;
    password?: string | null;
  }

  function generateUniqueId(): string {
    return Math.random().toString(36).slice(2, 10);
  }

  const store = useAccountsStore();
  const accounts = ref<AccountLocal[]>([]);

  onMounted(() => {
    store.loadFromLocalStorage();
    accounts.value = store.accounts.map(a => ({
      id: a.id,
      labels: Array.isArray(a.labels)
        ? (a.labels.map((l: LabelObj) => l.text).join(';'))
        : (typeof a.labels === 'string' ? a.labels : ''),
      type: a.type ?? null,
      login: a.login,
      password: a.password ?? null
    }))
  })

  // Добавить новую запись
  function handleAddAccount() {
    const newAcc: AccountLocal = {
      id: generateUniqueId(),
      labels: '',
      type: null,
      login: '',
      password: null
    }
    accounts.value.push(newAcc);
    store.addAccount({
      id: newAcc.id,
      labels: [],
      type: newAcc.type,
      login: newAcc.login,
      password: newAcc.password
    });
  }

  // Обновить запись
  function handleUpdateAccount(updated: AccountLocal) {
    const index = accounts.value.findIndex(acc => acc.id === updated.id);
    if (index !== -1) {
      accounts.value[index] = { ...accounts.value[index], ...updated };
    }
    const labelsArr = updated.labels
      ? updated.labels.split(';').map(s => s.trim()).filter(Boolean).map(s => ({ text: s }))
      : [];
    const passwordToSave = updated.type === 'LDAP' ? null : updated.password;
    store.updateAccount({
      id: updated.id,
      labels: labelsArr,
      type: updated.type,
      login: updated.login,
      password: passwordToSave
    });
  }

  // Удалить запись
  function handleRemoveAccount(id: string) {
    const idx = accounts.value.findIndex(a => a.id === id);
    if (idx !== -1) accounts.value.splice(idx, 1);
    store.removeAccount(id);
  }
</script>

<template>
  <section>
    <!-- Заголовок + кнопка "Добавить" -->
    <n-space align="center" justify="space-between">
      <n-h2 style="margin:0">Учетные записи</n-h2>
      <n-button type="primary" size="small" @click="handleAddAccount">
        <template #icon>
          <n-icon>
            <AddCircleOutline />
          </n-icon>
        </template>
        Добавить
      </n-button>
    </n-space>

    <!-- Блок-подсказка -->
    <n-alert type="info" style="margin-top:12px">
      <template #icon>
        <n-icon>
          <HelpCircleOutline />
        </n-icon>
      </template>
      Для указания нескольких меток для одной пары логин/пароль используйте разделитель ;
    </n-alert>

    <!-- Форма -->
    <div style="margin-top: 20px;">
      <AccountForm
        :accounts="accounts"
        @update-account="handleUpdateAccount"
        @remove-account="handleRemoveAccount"
      />
    </div>
  </section>
</template>

<style scoped>
  section {
    padding: 50px 0;
  }
</style>
