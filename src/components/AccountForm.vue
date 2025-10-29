<script setup lang="ts">
  import { defineProps, defineEmits } from 'vue'
  import { NInput, NSelect, NButton, NIcon, NGrid, NGi, NFormItem, NForm } from 'naive-ui'
  import { TrashOutline } from '@vicons/ionicons5'

  interface Account {
    id: string;
    labels?: string;
    type: 'LDAP' | 'Локальная' | null;
    login: string;
    password?: string | null;
  }

  // Определяем пропсы, которые компонент будет принимать
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const props = defineProps<{
    accounts: Account[]
  }>()

  // Определяем события, которые компонент будет эмитировать
  const emit = defineEmits<{
    (e: 'updateAccount', account: Account): void // Событие обновления учетной записи
    (e: 'removeAccount', id: string): void      // Событие удаления учетной записи
  }>()

  // Опции для селектора типа записи
  const accountTypes = [
    { label: 'LDAP', value: 'LDAP' },
    { label: 'Локальная', value: 'Локальная' }
  ]

  // Функция для обновления поля в учетной записи и эмитирования события
  function updateField(account: Account, field: keyof Account, value: unknown) {
    const updatedAccount = { ...account, [field]: value }
    emit('updateAccount', updatedAccount)
  }

  // Функция для удаления учетной записи
  function removeAccount(id: string) {
    emit('removeAccount', id)
  }

  // Вспомогательные функции для простой валидации
  const validateRequired = (value: unknown) => value !== null && value !== undefined && value !== '';
  const validateLength = (value: string | undefined | null, maxLength: number) => {
    if (!value) return true; // Если поле не требуется, длина не проверяется
    return value.length <= maxLength;
  };
</script>

<template>
  <NForm :show-feedback="false">
    <!-- Заголовки столбцов -->
    <NGrid :cols="5" x-gap="12" style="margin-bottom: 8px;">
      <NGi>
        <div style="font-weight: bold;">Метки</div>
      </NGi>
      <NGi>
        <div style="font-weight: bold;">Тип записи</div>
      </NGi>
      <NGi>
        <div style="font-weight: bold;">Логин</div>
      </NGi>
      <NGi>
        <div style="font-weight: bold;">Пароль</div>
      </NGi>
      <NGi />
    </NGrid>

    <div v-if="accounts.length === 0" style="text-align: center; color: #888; padding: 20px 0;">
      Пока нет учетных записей. Нажмите "Добавить", чтобы создать новую.
    </div>

    <!-- Итерация по каждой учетной записи -->
    <NGrid
      v-for="account in accounts"
      :key="account.id"
      :cols="5"
      x-gap="12"
      style="margin-bottom: 12px; align-items: end;"
    >
      <!-- Столбец: Метки -->
      <NGi>
        <NFormItem :show-feedback="false">
          <NInput
            :value="account.labels"
            @update:value="value => updateField(account, 'labels', value)"
            placeholder="Метки (необязательно)"
            :maxlength="50"
            clearable
          />
        </NFormItem>
      </NGi>

      <!-- Столбец: Тип записи -->
      <NGi>
        <NFormItem
          :validation-status="validateRequired(account.type) ? undefined : 'error'"
          :feedback="validateRequired(account.type) ? undefined : 'Обязательное поле'"
        >
          <NSelect
            :value="account.type"
            @update:value="value => updateField(account, 'type', value)"
            :options="accountTypes"
            placeholder="Выберите тип"
            clearable
          />
        </NFormItem>
      </NGi>

      <!-- Столбец: Логин -->
      <NGi>
        <NFormItem
          :validation-status="(validateRequired(account.login) && validateLength(account.login, 100)) ? undefined : 'error'"
          :feedback="!validateRequired(account.login) ? 'Обязательное поле' : (!validateLength(account.login, 100) ? 'Макс. 100 символов' : undefined)"
        >
          <NInput
            :value="account.login"
            @update:value="value => updateField(account, 'login', value)"
            placeholder="Логин"
            :maxlength="100"
            clearable
          />
        </NFormItem>
      </NGi>

      <!-- Столбец: Пароль (скрывается, если тип LDAP) -->
      <NGi>
        <NFormItem
          v-if="account.type !== 'LDAP'"
          :validation-status="(validateRequired(account.password) && validateLength(account.password, 100)) ? undefined : 'error'"
          :feedback="!validateRequired(account.password) ? 'Обязательное поле' : (!validateLength(account.password, 100) ? 'Макс. 100 символов' : undefined)"
        >
          <NInput
            type="password"
            show-password-on="mousedown"
            :value="account.password"
            @update:value="value => updateField(account, 'password', value)"
            placeholder="Пароль"
            :maxlength="100"
            clearable
          />
        </NFormItem>
        <div v-else style="height: 34px; line-height: 34px; color: #888;">
          (не требуется для LDAP)
        </div>
      </NGi>

      <!-- Столбец: Иконка удаления -->
      <NGi>
        <NButton quaternary circle type="error" @click="removeAccount(account.id)">
          <template #icon>
            <NIcon><TrashOutline /></NIcon>
          </template>
        </NButton>
      </NGi>
    </NGrid>
  </NForm>
</template>

<style scoped>
</style>
