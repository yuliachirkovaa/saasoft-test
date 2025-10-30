import type { Account } from '@/types';
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useAccountsStore = defineStore('accounts', () => {
    const accounts = ref<Account[]>([]);

    function loadFromLocalStorage() {
      const raw = localStorage.getItem('accounts_store');
      if (raw) {
        try {
          accounts.value = JSON.parse(raw);
        } catch (e) {
          console.log('loadFromLocalStorage error:', e);
          accounts.value = [];
        }
      }
    }

    function persist() {
      localStorage.setItem('accounts_store', JSON.stringify(accounts.value));
    }

    function addAccount(account: Account) {
      accounts.value.push(account);
      persist();
    }

    function updateAccount(updated: Account) {
      const i = accounts.value.findIndex(a => a.id === updated.id);
      if (i !== -1) {
        accounts.value[i] = { ...accounts.value[i], ...updated };
        persist();
      }
    }

    function removeAccount(id: string) {
      accounts.value = accounts.value.filter(a => a.id !== id);
      persist();
    }

    return {
      accounts,
      loadFromLocalStorage,
      persist,
      addAccount,
      updateAccount,
      removeAccount
    }
})
