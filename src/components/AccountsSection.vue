<script setup lang="ts">
  import { ref } from 'vue'
  import { NButton, NH2, NAlert, NIcon, NSpace } from 'naive-ui'
  import { AddCircleOutline, HelpCircleOutline } from '@vicons/ionicons5'
  import AccountForm from './AccountForm.vue'

  interface Account {
    id: string;
    labels?: string;
    type: 'LDAP' | 'Локальная' | null;
    login: string;
    password?: string | null;
  }

  const accounts = ref<Account[]>([])

  // Функция для генерации уникального ID (для ключа v-for)
  function generateUniqueId(): string {
    return Math.random().toString(36);
  }

  // Обработчик добавления новой учетной записи
  function handleAdd() {
    accounts.value.push({
      id: generateUniqueId(),
      labels: '',
      type: null,
      login: '',
      password: null
    })
  }

  // Обработчик обновления существующей учетной записи
  function handleUpdateAccount(updatedAccount: Account) {
    const index = accounts.value.findIndex(acc => acc.id === updatedAccount.id);
    if (index !== -1) {
      // Если тип изменился на LDAP, обнуляем пароль
      if (updatedAccount.type === 'LDAP' && accounts.value[index]?.type !== 'LDAP') {
        updatedAccount.password = null;
      }
      // Обновляем учетную запись
      accounts.value[index] = { ...accounts.value[index], ...updatedAccount };
    }
  }

  // Обработчик удаления учетной записи
  function handleRemoveAccount(id: string) {
    accounts.value = accounts.value.filter(acc => acc.id !== id);
  }
</script>

<template>
  <section>
    <!-- Заголовок + кнопка "Добавить" -->
    <n-space align="center" justify="space-between">
      <n-h2 style="margin:0">Учетные записи</n-h2>
      <n-button type="primary" size="small" @click="handleAdd">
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
