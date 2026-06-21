import { createRouter, createWebHistory } from 'vue-router';

const Index = () => import('../views/Index.vue');
const ExpeditionCenter = () => import('../views/ExpeditionCenter/index.vue');

const routes = [
  {
    path: '/',
    name: 'Index',
    component: Index,
    meta: {
      title: '海岛生存'
    }
  },
  {
    path: '/expedition',
    name: 'ExpeditionCenter',
    component: ExpeditionCenter,
    meta: {
      title: '远征指挥中心'
    }
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

export default router;