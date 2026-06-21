<template>
  <div class="settlement-panel">
    <div class="panel-header">
      <h3>💰 返程结算</h3>
      <p>查看已完成远征的收益统计和奖励</p>
    </div>

    <div class="stats-summary">
      <div class="summary-card success">
      <div class="summary-icon">✅</div>
      <div class="summary-info">
        <div class="summary-value">{{ successfulCount }}</div>
        <div class="summary-label">成功远征</div>
      </div>
    </div>
    <div class="summary-card failed">
      <div class="summary-icon">❌</div>
      <div class="summary-info">
        <div class="summary-value">{{ failedCount }}</div>
        <div class="summary-label">失败远征</div>
      </div>
    </div>
    <div class="summary-card total">
      <div class="summary-icon">📦</div>
      <div class="summary-info">
        <div class="summary-value">{{ totalRewardValue }}</div>
        <div class="summary-label">总收益价值</div>
      </div>
    </div>
    <div class="summary-card rate">
      <div class="summary-icon">📊</div>
      <div class="summary-info">
        <div class="summary-value">{{ successRate }}%</div>
        <div class="summary-label">成功率</div>
      </div>
    </div>
  </div>

    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane name="completed">
        <template #label>
          <span>已完成 ({{ completedList.length }})</span>
        </template>

        <div v-if="completedList.length === 0" class="empty-state">
          <div class="empty-icon">🏆</div>
          <p>暂无已完成的远征</p>
        </div>

        <div v-else class="settlement-list">
          <div v-for="team in completedList" :key="team.id" class="settlement-card success">
            <div class="card-header">
              <div class="team-info">
              <span class="team-icon">🎯</span>
              <span class="team-name">{{ team.name }}</span>
              <el-tag type="success" size="small" effect="dark">凯旋归来</el-tag>
            </div>
            <div class="route-info">
              <span class="route-icon">{{ getRouteById(team.routeId)?.icon }}</span>
              <span>{{ getRouteById(team.routeId)?.name }}</span>
            </div>
          </div>

            <div class="card-body">
            <div class="time-info">
              <div class="time-item">
                <span class="time-label">出发时间</span>
                <span class="time-value">{{ team.startTime }}</span>
              </div>
              <div class="time-item">
                <span class="time-label">返回时间</span>
                <span class="time-value">{{ team.endTime }}</span>
              </div>
            </div>

            <div class="rewards-section">
              <h5>🎁 获得奖励</h5>
              <div class="rewards-grid">
                <div v-for="(value, key) in team.rewards" :key="key" class="reward-item" v-show="value > 0">
                  <span class="reward-icon">{{ getRewardIcon(key) }}</span>
                  <span class="reward-name">{{ getRewardName(key) }}</span>
                  <span class="reward-value">+{{ value }}</span>
                </div>
              </div>
            </div>

            <div class="members-section">
              <h5>👥 队伍成员</h5>
              <div class="members-row">
                <div v-for="memberId in team.members" :key="memberId" class="member-avatar">
                  <span class="avatar">{{ getMemberById(memberId)?.avatar }}</span>
                  <span class="name">{{ getMemberById(memberId)?.name }}</span>
                  <span class="level">Lv.{{ Math.floor(getMemberById(memberId)?.level || 1) }}</span>
                </div>
              </div>
            </div>

            <div class="events-section">
              <h5>📜 事件记录 ({{ team.eventsLog.length }})</h5>
              <div class="events-count">
                <span class="positive">正面: {{ getPositiveEvents(team) }}</span>
                <span class="negative">负面: {{ getNegativeEvents(team) }}</span>
                <span class="neutral">中性: {{ getNeutralEvents(team) }}</span>
              </div>
            </div>
          </div>

          <div class="card-footer">
            <el-button type="primary" size="small" @click="viewDetail(team)">
              查看详情
            </el-button>
            <el-button size="small" @click="addToCamp(team)">
              收入营地
            </el-button>
          </div>
        </div>
      </div>
      </el-tab-pane>

      <el-tab-pane name="failed">
        <template #label>
          <span>失败 ({{ failedList.length }})</span>
        </template>

        <div v-if="failedList.length === 0" class="empty-state">
          <div class="empty-icon">💔</div>
          <p>暂无失败的远征记录</p>
        </div>

        <div v-else class="settlement-list">
          <div v-for="team in failedList" :key="team.id" class="settlement-card failed">
            <div class="card-header">
              <div class="team-info">
              <span class="team-icon">🎯</span>
              <span class="team-name">{{ team.name }}</span>
              <el-tag type="danger" size="small" effect="dark">远征失败</el-tag>
            </div>
            <div class="route-info">
              <span class="route-icon">{{ getRouteById(team.routeId)?.icon }}</span>
              <span>{{ getRouteById(team.routeId)?.name }}</span>
            </div>
          </div>

          <div class="fail-reason">
            <strong>失败原因:</strong> {{ team.failReason || '未知原因' }}
          </div>

          <div class="card-footer">
            <el-button type="danger" size="small" @click="retryExpedition(team)">
              重新组队再来
            </el-button>
          </div>
        </div>
      </div>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="detailVisible" title="远征详情" width="600px">
      <div v-if="selectedTeam" class="detail-content">
        <div class="detail-header">
          <h3>{{ selectedTeam.name }}</h3>
          <el-tag :type="selectedTeam.status === 'completed' ? 'success' : 'danger'">
            {{ selectedTeam.status === 'completed' ? '成功' : '失败' }}
          </el-tag>
        </div>

        <div class="detail-section">
          <h4>📊 基本信息</h4>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">路线</span>
              <span class="info-value">{{ getRouteById(selectedTeam.routeId)?.name }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">补给方案</span>
              <span class="info-value">{{ getSupplyPlanById(selectedTeam.supplyId)?.name }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">出发时间</span>
              <span class="info-value">{{ selectedTeam.startTime }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">返回时间</span>
              <span class="info-value">{{ selectedTeam.endTime }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>🎁 获得奖励</h4>
          <div class="rewards-display">
            <div v-for="(value, key) in selectedTeam.rewards" :key="key" class="reward-item" v-show="value > 0">
              <span class="reward-icon">{{ getRewardIcon(key) }}</span>
              <span class="reward-name">{{ getRewardName(key) }}</span>
              <span class="reward-value">+{{ value }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>📜 事件日志</h4>
          <div class="event-log-list">
            <div v-for="(event, index) in selectedTeam.eventsLog" :key="index" class="log-item" :class="event.type">
              <span class="log-time">{{ event.triggerTime }}</span>
              <span class="log-icon">{{ getEventIcon(event.type) }}</span>
              <div class="log-content">
                <span class="log-name">{{ event.name }}</span>
                <span class="log-desc">{{ event.description }}</span>
              </div>
            </div>
            <div v-if="selectedTeam.eventsLog.length === 0" class="no-events">
              本次远征没有发生特殊事件
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { useExpeditionStore } from '../../../store';

const expeditionStore = useExpeditionStore();
const activeTab = ref('completed');
const detailVisible = ref(false);
const selectedTeam = ref(null);

const completedList = computed(() => 
  expeditionStore.expeditionTeams.filter(t => t.status === 'completed')
);

const failedList = computed(() => 
  expeditionStore.expeditionTeams.filter(t => t.status === 'failed')
);

const successfulCount = computed(() => completedList.value.length);
const failedCount = computed(() => failedList.value.length);

const successRate = computed(() => {
  const total = successfulCount.value + failedCount.value;
  if (total === 0) return 0;
  return Math.round(successfulCount.value / total * 100);
});

const totalRewardValue = computed(() => {
  let total = 0;
  completedList.value.forEach(team => {
    Object.values(team.rewards).forEach(value => {
      total += value;
    });
  });
  return total;
});

const getMemberById = (id) => expeditionStore.getMemberById(id);
const getRouteById = (id) => expeditionStore.getRouteById(id);
const getSupplyPlanById = (id) => expeditionStore.getSupplyPlanById(id);

const getRewardIcon = (key) => {
  const icons = {
    food: '🍖',
    water: '💧',
    wood: '🪵',
    stone: '🪨',
    ore: '⛏️',
    gem: '💎',
    artifact: '🏺'
  };
  return icons[key] || '📦';
};

const getRewardName = (key) => {
  const names = {
    food: '食物',
    water: '淡水',
    wood: '木材',
    stone: '石头',
    ore: '矿石',
    gem: '宝石',
    artifact: '神器'
  };
  return names[key] || key;
};

const getEventIcon = (type) => {
  const map = {
    positive: '🌟',
    negative: '⚠️',
    neutral: '📌'
  };
  return map[type] || '📋';
};

const getPositiveEvents = (team) => {
  return team.eventsLog.filter(e => e.type === 'positive').length;
};

const getNegativeEvents = (team) => {
  return team.eventsLog.filter(e => e.type === 'negative').length;
};

const getNeutralEvents = (team) => {
  return team.eventsLog.filter(e => e.type === 'neutral').length;
};

const viewDetail = (team) => {
  selectedTeam.value = team;
  detailVisible.value = true;
};

const addToCamp = (team) => {
  ElMessage.success('奖励已存入营地仓库！');
};

const retryExpedition = (team) => {
  ElMessage.info('可以在队伍编组中重新组建新队伍');
};
</script>

<style scoped>
.settlement-panel {
  color: white;
}

.panel-header {
  margin-bottom: 20px;
}

.panel-header h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
}

.panel-header p {
  margin: 0;
  opacity: 0.7;
  font-size: 14px;
}

.stats-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.summary-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.summary-card.success {
  border-left: 4px solid #67c23a;
}

.summary-card.failed {
  border-left: 4px solid #f56c6c;
}

.summary-card.total {
  border-left: 4px solid #e6a23c;
}

.summary-card.rate {
  border-left: 4px solid #409eff;
}

.summary-icon {
  font-size: 36px;
}

.summary-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 4px;
}

.summary-label {
  font-size: 13px;
  opacity: 0.7;
}

:deep(.el-tabs--border-card) {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

:deep(.el-tabs--border-card > .el-tabs__header) {
  background: rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

:deep(.el-tabs--border-card > .el-tabs__header .el-tabs__item) {
  color: rgba(255, 255, 255, 0.7);
  border: none;
}

:deep(.el-tabs--border-card > .el-tabs__header .el-tabs__item.is-active) {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: rgba(255, 255, 255, 0.6);
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.settlement-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.settlement-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.settlement-card.success {
  border-left: 4px solid #67c23a;
}

.settlement-card.failed {
  border-left: 4px solid #f56c6c;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.team-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.team-icon {
  font-size: 24px;
}

.team-name {
  font-size: 18px;
  font-weight: bold;
}

.route-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  opacity: 0.9;
}

.route-icon {
  font-size: 18px;
}

.card-body {
  margin-bottom: 16px;
}

.time-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}

.time-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.time-label {
  font-size: 12px;
  opacity: 0.6;
}

.time-value {
  font-size: 13px;
}

.rewards-section,
.members-section,
.events-section {
  margin-bottom: 16px;
}

.rewards-section h5,
.members-section h5,
.events-section h5 {
  margin: 0 0 10px 0;
  font-size: 14px;
  opacity: 0.9;
}

.rewards-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.reward-item {
  display: flex;
  align-items: center;
  gap: 6px;
  background: rgba(103, 194, 58, 0.15);
  padding: 8px 14px;
  border-radius: 20px;
  border: 1px solid rgba(103, 194, 58, 0.3);
}

.reward-icon {
  font-size: 18px;
}

.reward-name {
  font-size: 13px;
}

.reward-value {
  font-size: 14px;
  font-weight: bold;
  color: #67c23a;
}

.members-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.member-avatar {
  text-align: center;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.member-avatar .avatar {
  font-size: 24px;
  display: block;
  margin-bottom: 4px;
}

.member-avatar .name {
  font-size: 12px;
  display: block;
  margin-bottom: 2px;
}

.member-avatar .level {
  font-size: 11px;
  opacity: 0.7;
}

.events-count {
  display: flex;
  gap: 16px;
  font-size: 13px;
}

.events-count .positive {
  color: #67c23a;
}

.events-count .negative {
  color: #f56c6c;
}

.events-count .neutral {
  color: #409eff;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.fail-reason {
  padding: 12px;
  background: rgba(245, 108, 108, 0.15);
  border-radius: 8px;
  font-size: 14px;
  margin-bottom: 16px;
}

.detail-content {
  color: #333;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.detail-header h3 {
  margin: 0;
  font-size: 20px;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #303133;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  background: #f5f7fa;
  border-radius: 8px;
}

.info-label {
  font-size: 12px;
  color: #909399;
}

.info-value {
  font-size: 14px;
  font-weight: 500;
}

.rewards-display {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.rewards-display .reward-item {
  background: #f0f9eb;
  border-color: #c2e7b0;
}

.rewards-display .reward-value {
  color: #67c23a;
}

.event-log-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.log-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
  border-left: 3px solid #dcdfe6;
}

.log-item.positive {
  border-left-color: #67c23a;
  background: #f0f9eb;
}

.log-item.negative {
  border-left-color: #f56c6c;
  background: #fef0f0;
}

.log-item.neutral {
  border-left-color: #409eff;
  background: #ecf5ff;
}

.log-time {
  font-size: 12px;
  color: #909399;
  min-width: 80px;
}

.log-icon {
  font-size: 18px;
}

.log-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.log-name {
  font-weight: 500;
  font-size: 14px;
}

.log-desc {
  font-size: 12px;
  color: #606266;
}

.no-events {
  text-align: center;
  padding: 20px;
  color: #c0c4cc;
  font-size: 14px;
}

@media (max-width: 600px) {
  .stats-summary {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .time-info {
    grid-template-columns: 1fr;
  }
}
</style>
