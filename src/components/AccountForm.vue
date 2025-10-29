<script setup lang="ts">
  import { reactive } from 'vue';
  import { NInput, NSelect, NButton, NIcon, NGrid, NGi, NFormItem, NForm } from 'naive-ui';
  import { TrashOutline } from '@vicons/ionicons5';
  import type { AccountLocal } from './AccountsSection.vue';

  const props = defineProps<{
    accounts: AccountLocal[]
  }>();

  const emit = defineEmits<{
    (e: 'updateAccount', account: AccountLocal): void
    (e: 'removeAccount', id: string): void
  }>();

  const accountTypes = [
    { label: 'LDAP', value: 'LDAP' },
    { label: 'Локальная', value: 'Локальная' }
  ];

  const errors = reactive<{ [id: string]: Partial<Record<keyof AccountLocal, string>> }>({});
  function ensureErrorState(id: string) {
    if (!errors[id]) {
      errors[id] = {};
    }
  }

  // Валидационные функции
  const validateRequired = (value: unknown) => value !== null && value !== undefined && value !== '';
  const validateLength = (value: string | undefined | null, maxLength: number) => {
    if (!value) return true;
    return value.length <= maxLength;
  }

  function validateAccount(account: AccountLocal) {
    ensureErrorState(account.id);
    const e = errors[account.id];
    let ok = true;
    if (!validateRequired(account.type)) {
      e!.type = 'Обязательное поле';
      ok = false;
    } else {
      delete e!.type;
    }
    if (!validateRequired(account.login)) {
      e!.login = 'Обязательное поле';
      ok = false;
    } else if (!validateLength(account.login, 100)) {
      e!.login = 'Макс. 100 символов';
      ok = false;
    } else {
      delete e!.login;
    }
    if (account.type !== 'LDAP') {
      if (!validateRequired(account.password)) {
        e!.password = 'Обязательное поле';
        ok = false;
      } else if (!validateLength(account.password as string, 100)) {
        e!.password = 'Макс. 100 символов';
        ok = false;
      } else {
        delete e!.password;
      }
    } else {
      delete e!.password;
    }
    if (account.labels && !validateLength(account.labels, 50)) {
      e!.labels = 'Макс. 50 символов';
      ok = false;
    } else {
      delete e!.labels;
    }
    return ok;
  }

  function updateLocalField(account: AccountLocal, field: keyof AccountLocal, value: unknown) {
    const acc = props.accounts.find(a => a.id === account.id);
    if (!acc) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (acc as any)[field] = value;
  }

  function onInputBlur(account: AccountLocal, field: keyof AccountLocal) {
    ensureErrorState(account.id);
    const e = errors[account.id];
    if (field === 'login') {
      if (!validateRequired(account.login)) e!.login = 'Обязательное поле';
      else if (!validateLength(account.login, 100)) e!.login = 'Макс. 100 символов';
      else delete e!.login;
    }
    if (field === 'password') {
      if (account.type !== 'LDAP') {
        if (!validateRequired(account.password)) e!.password = 'Обязательное поле';
        else if (!validateLength(account.password as string, 100)) e!.password = 'Макс. 100 символов';
        else delete e!.password;
      } else {
        delete e!.password;
      }
    }
    if (field === 'labels') {
      if (account.labels && !validateLength(account.labels, 50)) e!.labels = 'Макс. 50 символов';
      else delete e!.labels;
    }
    const hasAnyError = Object.keys(e!).length > 0;
    if (!hasAnyError) {
      if (validateAccount(account)) {
        emit('updateAccount', { ...account });
      }
    }
  }

  function onSelectChange(account: AccountLocal, value: string) {
    updateLocalField(account, 'type', value);
    if (value === 'LDAP') {
      updateLocalField(account, 'password', null);
    }
    if (validateAccount(account)) {
      emit('updateAccount', { ...account });
    }
  }

  function removeAccount(id: string) {
    emit('removeAccount', id);
  }
</script>

<template>
  <n-form :show-feedback="false">
    <!-- Заголовки столбцов -->
    <n-grid :cols="5" x-gap="12" style="margin-bottom: 8px;">
      <n-gi>
        <div style="font-weight: bold;">Метки</div>
      </n-gi>
      <n-gi>
        <div style="font-weight: bold;">Тип записи</div>
      </n-gi>
      <n-gi>
        <div style="font-weight: bold;">Логин</div>
      </n-gi>
      <n-gi>
        <div style="font-weight: bold;">Пароль</div>
      </n-gi>
      <n-gi />
    </n-grid>

    <div v-if="accounts.length === 0" style="text-align: center; color: #888; padding: 20px 0;">
      Пока нет учетных записей. Нажмите "Добавить", чтобы создать новую.
    </div>

    <n-grid v-for="account in accounts" :key="account.id" :cols="5" x-gap="12" style="margin-bottom:12px; align-items:end">
      <!-- Столбец Метки -->
      <n-gi>
        <n-form-item
          :show-feedback="false"
          :validation-status="errors[account.id]?.labels
            ? 'error'
            : undefined"
          :feedback="errors[account.id]?.labels"
        >
          <n-input
            :value="account.labels"
            @update:value="value => updateLocalField(account, 'labels', value)"
            @blur="() => onInputBlur(account, 'labels')"
            placeholder="Метки (необязательно)"
            :maxlength="50"
            clearable
          />
        </n-form-item>
      </n-gi>

      <!-- Столбец Тип записи -->
      <n-gi>
        <n-form-item
          :show-feedback="false"
          :validation-status="errors[account.id]?.type
            ? 'error'
            : undefined"
          :feedback="errors[account.id]?.type"
        >
          <n-select
            :value="account.type"
            @update:value="value => onSelectChange(account, value)"
            :options="accountTypes"
            placeholder="Выберите тип"
            clearable
          />
        </n-form-item>
      </n-gi>

      <!-- Столбец Логин -->
      <n-gi>
        <n-form-item
          :show-feedback="false"
          :validation-status="errors[account.id]?.login
            ? 'error'
            : undefined"
          :feedback="errors[account.id]?.login"
        >
          <n-input
            :value="account.login"
            @update:value="value => updateLocalField(account, 'login', value)"
            @blur="() => onInputBlur(account, 'login')"
            placeholder="Логин"
            :maxlength="100"
            clearable
          />
        </n-form-item>
      </n-gi>

      <!-- Столбец Пароль -->
      <n-gi>
        <n-form-item
          v-if="account.type !== 'LDAP'"
          :show-feedback="false"
          :validation-status="errors[account.id]?.password
            ? 'error'
            : undefined"
          :feedback="errors[account.id]?.password"
        >
          <n-input
            type="password"
            show-password-on="mousedown"
            :value="account.password"
            @update:value="value => updateLocalField(account, 'password', value)"
            @blur="() => onInputBlur(account, 'password')"
            placeholder="Пароль"
            :maxlength="100"
            clearable
          />
        </n-form-item>
        <div v-else style="height:34px; line-height:34px; color:#888">
          (не требуется для LDAP)
        </div>
      </n-gi>

      <!-- Столбец Иконка удаления -->
      <n-gi>
        <n-button quaternary circle type="error" @click="removeAccount(account.id)">
          <template #icon>
            <n-icon>
              <TrashOutline />
            </n-icon>
          </template>
        </n-button>
      </n-gi>
    </n-grid>
  </n-form>
</template>

