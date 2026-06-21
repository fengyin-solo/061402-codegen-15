<template>
  <div class="event-tracker">
    <div class="tracker-header">
      <h3>⚡ 途中事件</h3>
      <p>监控远征队伍进度，处理途中随机事件</p>
    </div>

    <div v-if="activeExpeditions.length === 0" class="empty-state">
      <div class="empty-icon">🏕️</div>
      <p>暂无进行中的远征队伍</p>
      <p class="hint">所有队伍都在营地休整中</p>
    </div>

    <div v-else class="expeditions-list">
      <div v-for="team in activeExpeditions" :key="team.id" class="expedition-card">
        <div class="card-header">
          <div class="team-info">
            <span class="team-icon">🎯</span>
            <span class="team-name">{{ team.name }}</span>
            <el-tag type="primary" size="small" effect="dark">进行中</el-tag>
          </div>
          <div class="route-info">
            <span class="route-icon">{{ getRouteById(team.routeId)?.icon }}</span>
            <span class="route-name">{{ getRouteById(team.routeId)?.name }}</span>
          </div>
        </div>

        <div class="progress-section">
          <div class="progress-header">
            <span class="progress-label">远征进度</span>
            <span class="progress-value">{{ team.progress }}%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: team.progress + '%' }"></div>
            <div class="progress-markers">
              <span class="marker start">🏕️</span>
              <span class="marker end">🏁</span>
            </div>
          </div>
          <div class="progress-info">
            <span>出发时间: {{ team.startTime }}</span>
            <span>预计剩余: {{ getEstimatedTime(team) }}</span>
          </div>
        </div>

        <div class="team-members">
          <span class="members-label">队伍成员:</span>
          <div class="members-avatars">
            <div v-for="memberId in team.members" :key="memberId" class="member-avatar" :title="getMemberById(memberId)?.name">
              <span class="avatar">{{ getMemberById(memberId)?.avatar }}</span>
              <div class="member-health">
                <div class="health-bar" :style="{ width: getMemberById(memberId)?.health + '%' }"></div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="team.currentEvent" class="current-event">
          <div class="event-banner" :class="team.currentEvent.type">
            <span class="event-type-badge">{{ getEventTypeText(team.currentEvent.type) }}</span>
            <span class="event-name">{{ team.currentEvent.name }}</span>
          </div>
          <div class="event-detail">
            <p class="event-desc">{{ team.currentEvent.description }}</p>
            <div class="event-effects">
              <div v-for="(value, key) in team.currentEvent.effect" :key="key" class="effect-item" :class="{ positive: value > 0, negative: value < 0 }">
                <span class="effect-icon">{{ getEffectIcon(key) }}</span>
                <span class="effect-name">{{ getEffectName(key) }}</span>
                <span class="effect-value">{{ value > 0 ? '+' : '' }}{{ value }}</span>
              </div>
            </div>
            <el-button type="primary" size="small" @click="handleEvent(team.id)">
              处理事件
            </el-button>
          </div>
        </div>

        <div class="actions-row">
          <el-button @click="triggerEvent(team.id)" :disabled="team.currentEvent !== null">
            ⚡ 触发事件
          </el-button>
          <el-button type="primary" @click="advanceTeam(team.id)">
            ▶️ 推进进度
          </el-button>
        </div>

        <div class="events-log">
          <div class="log-header">
            <span>📜 事件日志 ({{ team.eventsLog.length }})</span>
          </div>
          <div v-if="team.eventsLog.length === 0" class="log-empty">
            暂无事件记录
          </div>
          <div v-else class="log-list">
            <div v-for="(event, index) in team.eventsLog" :key="index" class="log-item" :class="event.type">
              <span class="log-time">{{ event.triggerTime }}</span>
              <span class="log-icon">{{ getEventIcon(event.type) }}</span>
              <span class="log-name">{{ event.name }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { ElMessage } from 'element-plus';
import { useExpeditionStore } from '../../../store';

const expeditionStore = useExpeditionStore();

const activeExpeditions = computed(() => expeditionStore.activeExpeditions);
const getMemberById = (id) => expeditionStore.getMemberById(id);
const getRouteById = (id) => expeditionStore.getRouteById(id);

const getEstimatedTime = (team) => {
  const route = getRouteById(team.routeId);
  if (!route) return '未知';
  const remaining = Math.ceil((100 - team.progress) / 100 * route.duration);
  return `约${remaining}天`;
};

const getEventTypeText = (type) => {
  const map = {
    positive: '🌟 好事发生',
    negative: '⚠️ 遭遇危机',
    neutral: '📌 途中见闻'
  };
  return map[type] || type;
};

const getEventIcon = (type) => {
  const map = {
    positive: '🌟',
    negative: '⚠️',
    neutral: '📌'
  };
  return map[type] || '📋';
};

const getEffectIcon = (key) => {
  const icons = {
    food: '🍖',
    water: '💧',
    wood: '🪵',
    stone: '🪨',
    ore: '⛏️',
    gem: '💎',
    health: '❤️',
    stamina: '⚡',
    medicine: '💊',
    tools: '🔧',
    timeBonus: '⏰'
  };
  return icons[key] || '📦';
};

const getEffectName = (key) => {
  const names = {
    food: '食物',
    water: '淡水',
    wood: '木材',
    stone: '石头',
    ore: '矿石',
    gem: '宝石',
    health: '生命值',
    stamina: '体力',
    medicine: '药品',
    tools: '工具',
    timeBonus: '时间'
  };
  return names[key] || key;
};

const triggerEvent = (teamId) => {
  const event = expeditionStore.triggerRandomEvent(teamId);
  if (event) {
    ElMessage.info(`触发事件: ${event.name}`);
  }
};

const handleEvent = (teamId) => {
  expeditionStore.clearEvent(teamId);
  ElMessage.success('事件已处理');
};

const advanceTeam = (teamId) => {
  const team = expeditionStore.getTeamById(teamId);
  if (team.currentEvent) {
    ElMessage.warning('请先处理当前事件！');
    return;
  }
  
  expeditionStore.advanceProgress(teamId, 20);
  
  const rand = Math.random();
  if (rand < 0.4) {
    setTimeout(() => {
      const event = expeditionStore.triggerRandomEvent(teamId);
      if (event) {
        ElMessage({
          message: `途中发生了事件: ${event.name}`,
          type: event.type === 'positive' ? 'success' : event.type === 'negative' ? 'warning' : 'info'
        });
      }
    }, 500);
  }
  
  const updatedTeam = expeditionStore.getTeamById(teamId);
  if (updatedTeam.status === 'completed') {
    ElMessage.success('远征队伍已成功返回！');
  }
};
</script>

<style scoped>
.event-tracker {
  color: white;
}

.tracker-header {
  margin-bottom: 24px;
}

.tracker-header h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
}

.tracker-header p {
  margin: 0;
  opacity: 0.7;
  font-size: 14px;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.empty-state p {
  margin: 0 0 8px 0;
  font-size: 18px;
}

.empty-state .hint {
  font-size: 14px;
  opacity: 0.6;
}

.expeditions-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.expedition-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 24px;
  border: 1px solid rgba(102, 126, 234, 0.3);
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.05) 100%);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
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
}

.route-icon {
  font-size: 20px;
}

.progress-section {
  margin-bottom: 20px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.progress-label {
  font-size: 14px;
}

.progress-value {
  font-size: 14px;
  font-weight: bold;
  color: #67c23a;
}

.progress-bar {
  position: relative;
  height: 20px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #67c23a 0%, #409eff 100%);
  border-radius: 10px;
  transition: width 0.5s ease;
}

.progress-markers {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 8px;
  pointer-events: none;
}

.marker {
  font-size: 14px;
  filter: drop-shadow(0 1px 2px rgba(0,0,0,0.5));
}

.progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  opacity: 0.7;
}

.team-members {
  margin-bottom: 20px;
  padding: 12px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.members-label {
  font-size: 13px;
  opacity: 0.8;
  margin-right: 12px;
}

.members-avatars {
  display: inline-flex;
  gap: 12px;
  vertical-align: middle;
}

.member-avatar {
  text-align: center;
}

.member-avatar .avatar {
  font-size: 28px;
  display: block;
  margin-bottom: 4px;
}

.member-health {
  width: 30px;
  height: 4px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 2px;
  overflow: hidden;
  margin: 0 auto;
}

.health-bar {
  height: 100%;
  background: #67c23a;
  border-radius: 2px;
  transition: width 0.3s ease;
}

.current-event {
  margin-bottom: 20px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.event-banner {
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.event-banner.positive {
  background: linear-gradient(90deg, rgba(103, 194, 58, 0.3) 0%, rgba(103, 194, 58, 0.1) 100%);
}

.event-banner.negative {
  background: linear-gradient(90deg, rgba(245, 108, 108, 0.3) 0%, rgba(245, 108, 108, 0.1) 100%);
}

.event-banner.neutral {
  background: linear-gradient(90deg, rgba(64, 158, 255, 0.3) 0%, rgba(64, 158, 255, 0.1) 100%);
}

.event-type-badge {
  font-size: 12px;
  font-weight: bold;
}

.event-name {
  font-size: 16px;
  font-weight: bold;
}

.event-detail {
  padding: 16px;
  background: rgba(0, 0, 0, 0.2);
}

.event-desc {
  margin: 0 0 12px 0;
  font-size: 14px;
  opacity: 0.9;
}

.event-effects {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}

.effect-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  font-size: 13px;
}

.effect-item.positive .effect-value {
  color: #67c23a;
}

.effect-item.negative .effect-value {
  color: #f56c6c;
}

.effect-icon {
  font-size: 14px;
}

.actions-row {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.events-log {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  padding: 12px;
}

.log-header {
  font-size: 13px;
  opacity: 0.8;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.log-empty {
  text-align: center;
  padding: 20px;
  font-size: 13px;
  opacity: 0.5;
}

.log-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 150px;
  overflow-y: auto;
}

.log-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
  font-size: 12px;
}

.log-item.positive {
  border-left: 3px solid #67c23a;
}

.log-item.negative {
  border-left: 3px solid #f56c6c;
}

.log-item.neutral {
  border-left: 3px solid #409eff;
}

.log-time {
  opacity: 0.6;
  font-size: 11px;
  min-width: 80px;
}

.log-icon {
  font-size: 14px;
}

.log-name {
  flex: 1;
}

@media (max-width: 600px) {
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .actions-row {
    flex-direction: column;
  }
}
</style>
