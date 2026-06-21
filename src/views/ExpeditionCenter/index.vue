<template>
  <div class="expedition-center">
    <div class="center-header">
      <h1>🎯 远征指挥中心</h1>
      <p>编组队伍、规划路线、管理补给、统筹远征全局</p>
    </div>

    <el-tabs v-model="activeTab" class="expedition-tabs" type="card">
      <el-tab-pane label="营地总览" name="overview">
        <CampOverview />
      </el-tab-pane>
      
      <el-tab-pane label="队伍编组" name="team">
        <TeamEditor @create-team="handleCreateTeam" @edit-team="handleEditTeam" />
      </el-tab-pane>
      
      <el-tab-pane label="路线规划" name="route">
        <RoutePlanner />
      </el-tab-pane>
      
      <el-tab-pane label="补给方案" name="supply">
        <SupplyManager />
      </el-tab-pane>
      
      <el-tab-pane label="出发审批" name="approval">
        <ApprovalPanel />
      </el-tab-pane>
      
      <el-tab-pane label="途中事件" name="events">
        <EventTracker />
      </el-tab-pane>
      
      <el-tab-pane label="返程结算" name="settlement">
        <SettlementPanel />
      </el-tab-pane>
    </el-tabs>

    <el-dialog
      v-model="teamDialogVisible"
      title="编辑远征队伍"
      width="800px"
      :close-on-click-modal="false"
    >
      <TeamForm
        v-if="teamDialogVisible"
        :team="currentTeam"
        @save="handleSaveTeam"
        @cancel="teamDialogVisible = false"
      />
    </el-dialog>
  </div>
</template>

<script setup>import { ref, provide } from 'vue';
import { useExpeditionStore } from '../../store';
import CampOverview from './components/CampOverview.vue';
import TeamEditor from './components/TeamEditor.vue';
import RoutePlanner from './components/RoutePlanner.vue';
import SupplyManager from './components/SupplyManager.vue';
import ApprovalPanel from './components/ApprovalPanel.vue';
import EventTracker from './components/EventTracker.vue';
import SettlementPanel from './components/SettlementPanel.vue';
import TeamForm from './components/TeamForm.vue';
const expeditionStore = useExpeditionStore();
const activeTab = ref('overview');
const teamDialogVisible = ref(false);
const currentTeam = ref(null);
provide('expeditionStore', expeditionStore);
const handleCreateTeam = () => {
 currentTeam.value = null;
 teamDialogVisible.value = true;
};

const handleEditTeam = (team) => {
 currentTeam.value = team;
 teamDialogVisible.value = true;
};

const handleSaveTeam = (teamData) => {
 if (currentTeam.value) {
 expeditionStore.updateExpeditionTeam(currentTeam.value.id, teamData);
 }
 else {
 expeditionStore.createExpeditionTeam(teamData);
 }
 teamDialogVisible.value = false;
};
</script>

<style scoped>
.expedition-center {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  padding: 20px;
}

.center-header {
  text-align: center;
  color: white;
  margin-bottom: 30px;
}

.center-header h1 {
  font-size: 36px;
  margin: 0 0 10px 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.center-header p {
  font-size: 16px;
  margin: 0;
  opacity: 0.8;
}

.expedition-tabs {
  max-width: 1400px;
  margin: 0 auto;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  backdrop-filter: blur(10px);
}

:deep(.el-tabs--card > .el-tabs__header .el-tabs__item) {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

:deep(.el-tabs--card > .el-tabs__header .el-tabs__item.is-active) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-color: transparent;
}

:deep(.el-tabs__content) {
  padding-top: 20px;
  color: white;
}

@media (max-width: 768px) {
  .center-header h1 {
    font-size: 24px;
  }
  
  .expedition-tabs {
    padding: 10px;
  }
}
</style>
