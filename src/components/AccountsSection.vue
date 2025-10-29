<script setup lang="ts">
  import { NButton, NH2, NAlert, NIcon, NSpace } from 'naive-ui'
  import { AddCircleOutline, HelpCircleOutline } from '@vicons/ionicons5'
  function handleAdd() {
    // ваша логика добавления учетной записи
  }
</script>

<template>
  <section>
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

    <n-alert type="info" style="margin-top:12px">
      <template #icon>
        <n-icon>
          <HelpCircleOutline />
        </n-icon>
      </template>
      Для указания нескольких меток для одной пары логин/пароль используйте разделитель ;
    </n-alert>
  </section>
</template>

<style scoped>
  section {
    padding: 50px 0;
  }
</style>
