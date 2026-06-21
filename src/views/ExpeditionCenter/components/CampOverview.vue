<template>
  <div class="camp-overview">
    <div class="stats-row">
      <div class="stat-card total">
        <div class="stat-icon">🏕️</div>
        <div class="stat-info">
          <div class="stat-value">{{ campStats.totalExpeditions }}</div>
          <div class="stat-label">总远征次数</div>
        </div>
      </div>
      
      <div class="stat-card success">
        <div class="stat-icon">✅</div>
        <div class="stat-info">
          <div class="stat-value">{{ campStats.successfulExpeditions }}</div>
          <div class="stat-label">成功次数</div>
        </div>
      </div>
      
      <div class="stat-card failed">
        <div class="stat-icon">❌</div>
        <div class="stat-info">
          <div class="stat-value">{{ campStats.failedExpeditions }}</div>
          <div class="stat-label">失败次数</div>
        </div>
      </div>
      
      <div class="stat-card distance">
        <div class="stat-icon">📏</div>
        <div class="stat-info">
          <div class="stat-value">{{ campStats.totalDistance }}</div>
          <div class="stat-label">总探索距离(km)</div>
        </div>
      </div>
    </div>

    <div class="content-row">
      <div class="section-card">
        <h3>📊 资源总收益</h3>
        <div class="rewards-grid">
          <div class="reward-item">
            <span class="reward-icon">🍖</span>
            <span class="reward-name">食物</span>
            <span class="reward-value">{{ campStats.totalRewards.food }}</span>
          </div>
          <div class="reward-item">
            <span class="reward-icon">💧</span>
            <span class="reward-name">淡水</span>
            <span class="reward-value">{{ campStats.totalRewards.water }}</span>
          </div>
          <div class="reward-item">
            <span class="reward-icon">🪵</span>
            <span class="reward-name">木材</span>
            <span class="reward-value">{{ campStats.totalRewards.wood }}</span>
          </div>
          <div class="reward-item">
            <span class="reward-icon">🪨</span>
            <span class="reward-name">石头</span>
            <span class="reward-value">{{ campStats.totalRewards.stone }}</span>
          </div>
          <div class="reward-item">
            <span class="reward-icon">⛏️</span>
            <span class="reward-name">矿石</span>
            <span class="reward-value">{{ campStats.totalRewards.ore }}</span>
          </div>
          <div class="reward-item">
            <span class="reward-icon">💎</span>
            <span class="reward-name">宝石</span>
            <span class="reward-value">{{ campStats.totalRewards.gem }}</span>
          </div>
          <div class="reward-item artifact">
            <span class="reward-icon">🏺</span>
            <span class="reward-name">神器</span>
            <span class="reward-value">{{ campStats.totalRewards.artifact }}</span>
          </div>
        </div>
      </div>

      <div class="section-card">
        <h3>🏆 荣誉殿堂</h3>
        <div class="honor-list">
          <div class="honor-item">
            <span class="honor-icon">🥇</span>
            <div class="honor-content">
              <div class="honor-title">最佳小队</div>
              <div class="honor-value">{{ campStats.bestTeam }}</div>
            </div>
          </div>
          <div class="honor-item">
            <span class="honor-icon">🗺️</span>
            <div class="honor-content">
              <div class="honor-title">最常探索路线</div>
              <div class="honor-value">{{ campStats.bestRoute }}</div>
            </div>
          </div>
          <div class="honor-item">
            <span class="honor-icon">👥</span>
            <div class="honor-content">
              <div class="honor-title">可用队员</div>
              <div class="honor-value">{{ availableMembers.length }} / {{ members.length }}</div>
            </div>
          </div>
          <div class="honor-item">
            <span class="honor-icon">🚀</span>
            <div class="honor-content">
              <div class="honor-title">进行中远征</div>
              <div class="honor-value">{{ activeExpeditions.length }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="section-card">
      <h3>🔄 联动概览</h3>
      <div class="workflow-diagram">
        <div class="workflow-item">
          <div class="workflow-icon">👥</div>
          <div class="workflow-title">队伍编组</div>
          <div class="workflow-desc">选择队员组建小队</div>
          <div class="workflow-count">{{ draftExpeditions.length }} 个草稿</div>
        </div>
        <div class="workflow-arrow">→</div>
        <div class="workflow-item">
          <div class="workflow-icon">🗺️</div>
          <div class="workflow-title">路线规划</div>
          <div class="workflow-desc">选择远征目的地</div>
          <div class="workflow-count">{{ routes.length }} 条路线</div>
        </div>
        <div class="workflow-arrow">→</div>
        <div class="workflow-item">
          <div class="workflow-icon">🎒</div>
          <div class="workflow-title">补给配置</div>
          <div class="workflow-desc">准备物资装备</div>
          <div class="workflow-count">{{ supplyPlans.length }} 种方案</div>
        </div>
        <div class="workflow-arrow">→</div>
        <div class="workflow-item">
          <div class="workflow-icon">✅</div>
          <div class="workflow-title">出发审批</div>
          <div class="workflow-desc">审核远征计划</div>
          <div class="workflow-count">{{ pendingApproval.length }} 待审批</div>
        </div>
        <div class="workflow-arrow">→</div>
        <div class="workflow-item">
          <div class="workflow-icon">⚡</div>
          <div class="workflow-title">途中事件</div>
          <div class="workflow-desc">处理随机事件</div>
          <div class="workflow-count">{{ activeExpeditions.length }} 进行中</div>
        </div>
        <div class="workflow-arrow">→</div>
        <div class="workflow-item">
          <div class="workflow-icon">💰</div>
          <div class="workflow-title">返程结算</div>
          <div class="workflow-desc">计算收益奖励</div>
          <div class="workflow-count">{{ completedExpeditions.length }} 已完成</div>
        </div>
      </div>
    </div>

    <div class="section-card">
      <h3>📋 队员状态</h3>
      <div class="members-grid">
        <div v-for="member in members" :key="member.id" class="member-card" :class="member.status">
          <div class="member-avatar">{{ member.avatar }}</div>
          <div class="member-info">
            <div class="member-name">{{ member.name }}</div>
            <div class="member-role">{{ member.skill }} · Lv.{{ Math.floor(member.level) }}</div>
          </div>
          <div class="member-stats">
            <div class="stat-bar">
              <span class="bar-label">❤️</span>
              <div class="bar-bg">
                <div class="bar-fill health" :style="{ width: member.health + '%' }"></div>
              </div>
              <span class="bar-value">{{ member.health }}</span>
            </div>
            <div class="stat-bar">
              <span class="bar-label">⚡</span>
              <div class="bar-bg">
                <div class="bar-fill stamina" :style="{ width: member.stamina + '%' }"></div>
              </div>
              <span class="bar-value">{{ member.stamina }}</span>
            </div>
          </div>
          <div class="member-status">
            <el-tag :type="getStatusType(member.status)" size="small">
              {{ getStatusText(member.status) }}
            </el-tag>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useExpeditionStore } from '../../../store';

const expeditionStore = useExpeditionStore();

const members = computed(() => expeditionStore.members);
const routes = computed(() => expeditionStore.routes);
const supplyPlans = computed(() => expeditionStore.supplyPlans);
const campStats = computed(() => expeditionStore.campStats);
const availableMembers = computed(() => expeditionStore.availableMembers);
const activeExpeditions = computed(() => expeditionStore.activeExpeditions);
const draftExpeditions = computed(() => expeditionStore.draftExpeditions);
const completedExpeditions = computed(() => expeditionStore.completedExpeditions);
const pendingApproval = computed(() => expeditionStore.pendingApproval);

const getStatusText = (status) => {
  const statusMap = {
    idle: '待命',
    expedition: '远征中',
    resting: '休息中',
    injured: '受伤'
  };
  return statusMap[status] || status;
};

const getStatusType = (status) => {
  const typeMap = {
    idle: 'success',
    expedition: 'primary',
    resting: 'warning',
    injured: 'danger'
  };
  return typeMap[status] || 'info';
};
</script>

<style scoped>
.camp-overview {
  color: white;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.15);
}

.stat-card.total {
  border-left: 4px solid #667eea;
}

.stat-card.success {
  border-left: 4px solid #67c23a;
}

.stat-card.failed {
  border-left: 4px solid #f56c6c;
}

.stat-card.distance {
  border-left: 4px solid #e6a23c;
}

.stat-icon {
  font-size: 40px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.8;
}

.content-row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.section-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: 20px;
}

.section-card h3 {
  margin: 0 0 20px 0;
  font-size: 18px;
  color: white;
}

.rewards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
}

.reward-item {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  padding: 16px;
  text-align: center;
  transition: all 0.3s ease;
}

.reward-item:hover {
  background: rgba(255, 255, 255, 0.15);
}

.reward-item.artifact {
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.2) 0%, rgba(255, 165, 0, 0.2) 100%);
  border: 1px solid rgba(255, 215, 0, 0.3);
}

.reward-icon {
  font-size: 28px;
  display: block;
  margin-bottom: 8px;
}

.reward-name {
  display: block;
  font-size: 12px;
  opacity: 0.8;
  margin-bottom: 4px;
}

.reward-value {
  font-size: 20px;
  font-weight: bold;
  color: #67c23a;
}

.honor-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.honor-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.honor-icon {
  font-size: 28px;
}

.honor-title {
  font-size: 12px;
  opacity: 0.7;
  margin-bottom: 4px;
}

.honor-value {
  font-size: 16px;
  font-weight: bold;
}

.workflow-diagram {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.workflow-item {
  flex: 1;
  min-width: 100px;
  text-align: center;
  padding: 16px 8px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.workflow-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.workflow-title {
  font-weight: bold;
  margin-bottom: 4px;
  font-size: 14px;
}

.workflow-desc {
  font-size: 11px;
  opacity: 0.7;
  margin-bottom: 6px;
}

.workflow-count {
  font-size: 12px;
  color: #67c23a;
  background: rgba(103, 194, 58, 0.2);
  padding: 2px 8px;
  border-radius: 10px;
  display: inline-block;
}

.workflow-arrow {
  font-size: 24px;
  color: rgba(255, 255, 255, 0.5);
}

.members-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.member-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 16px;
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-rows: auto auto;
  gap: 8px 12px;
  align-items: center;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.member-card:hover {
  background: rgba(255, 255, 255, 0.12);
}

.member-card.expedition {
  border-color: rgba(102, 126, 234, 0.5);
  background: rgba(102, 126, 234, 0.15);
}

.member-avatar {
  font-size: 36px;
  grid-row: span 2;
}

.member-name {
  font-weight: bold;
  font-size: 16px;
}

.member-role {
  font-size: 12px;
  opacity: 0.7;
}

.member-stats {
  grid-column: 2;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.bar-label {
  font-size: 12px;
}

.bar-bg {
  flex: 1;
  height: 6px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 3px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.bar-fill.health {
  background: linear-gradient(90deg, #f56c6c, #e6a23c);
}

.bar-fill.stamina {
  background: linear-gradient(90deg, #67c23a, #409eff);
}

.bar-value {
  min-width: 30px;
  text-align: right;
  font-size: 11px;
  opacity: 0.8;
}

.member-status {
  grid-row: span 2;
  grid-column: 3;
}

@media (max-width: 900px) {
  .content-row {
    grid-template-columns: 1fr;
  }
  
  .workflow-diagram {
    flex-direction: column;
  }
  
  .workflow-arrow {
    transform: rotate(90deg);
  }
}

@media (max-width: 600px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .members-grid {
    grid-template-columns: 1fr;
  }
}
</style>
