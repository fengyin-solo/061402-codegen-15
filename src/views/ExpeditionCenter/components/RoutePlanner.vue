<template>
  <div class="route-planner">
    <div class="planner-header">
      <h3>🗺️ 路线规划</h3>
      <p>选择适合的远征路线，评估风险与收益</p>
    </div>

    <div class="routes-grid">
      <div 
        v-for="route in routes" 
        :key="route.id" 
        class="route-card"
        :class="[`difficulty-${route.difficulty}`, { selected: selectedRoute === route.id }]"
        @click="selectRoute(route.id)"
      >
        <div class="route-header">
          <span class="route-icon">{{ route.icon }}</span>
          <div class="route-title">
            <h4>{{ route.name }}</h4>
            <el-tag :type="getDifficultyTagType(route.difficulty)" size="small">
              {{ getDifficultyText(route.difficulty) }}
            </el-tag>
          </div>
        </div>

        <div class="route-info">
          <div class="info-item">
            <span class="info-icon">📏</span>
            <span class="info-label">距离</span>
            <span class="info-value">{{ route.distance }} km</span>
          </div>
          <div class="info-item">
            <span class="info-icon">⏱️</span>
            <span class="info-label">预计时长</span>
            <span class="info-value">{{ route.duration }} 天</span>
          </div>
        </div>

        <div class="route-section">
          <div class="section-title">🎁 预计收益</div>
          <div class="rewards-list">
            <div v-for="(value, key) in route.rewards" :key="key" class="reward-item">
              <span class="reward-icon">{{ getRewardIcon(key) }}</span>
              <span class="reward-name">{{ getRewardName(key) }}</span>
              <span class="reward-value">+{{ value }}</span>
            </div>
          </div>
        </div>

        <div class="route-section">
          <div class="section-title">⚠️ 风险因素</div>
          <div class="risks-list">
            <el-tag v-for="(risk, index) in route.risks" :key="index" size="small" type="danger" effect="plain">
              {{ risk }}
            </el-tag>
          </div>
        </div>

        <div class="route-footer">
          <el-button 
            v-if="selectedRoute !== route.id" 
            type="primary" 
            size="small"
            @click.stop="selectRoute(route.id)"
          >
            选择此路线
          </el-button>
          <el-button 
            v-else 
            type="success" 
            size="small"
            disabled
          >
            ✓ 已选择
          </el-button>
        </div>
      </div>
    </div>

    <div v-if="selectedRoute" class="route-detail">
      <div class="detail-card">
        <h4>📋 路线详情</h4>
        <div class="detail-content">
          <div class="detail-item">
            <span class="detail-label">路线名称</span>
            <span class="detail-value">{{ selectedRouteInfo?.name }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">难度等级</span>
            <span class="detail-value">
              <el-tag :type="getDifficultyTagType(selectedRouteInfo?.difficulty)">
                {{ getDifficultyText(selectedRouteInfo?.difficulty) }}
              </el-tag>
            </span>
          </div>
          <div class="detail-item">
            <span class="detail-label">探索距离</span>
            <span class="detail-value">{{ selectedRouteInfo?.distance }} 公里</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">预计时间</span>
            <span class="detail-value">{{ selectedRouteInfo?.duration }} 天</span>
          </div>
        </div>
        
        <div class="tip-box">
          <span class="tip-icon">💡</span>
          <span>难度越高的路线收益越丰厚，但风险也更大。建议根据队伍实力选择合适的路线。</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useExpeditionStore } from '../../../store';

const expeditionStore = useExpeditionStore();
const selectedRoute = ref(null);

const routes = computed(() => expeditionStore.routes);
const selectedRouteInfo = computed(() => {
  if (!selectedRoute.value) return null;
  return expeditionStore.getRouteById(selectedRoute.value);
});

const getDifficultyText = (level) => {
  const levels = ['', '简单', '普通', '困难', '极难', '噩梦'];
  return levels[level] || level;
};

const getDifficultyTagType = (level) => {
  const types = ['', 'success', 'warning', 'danger', 'danger', 'danger'];
  return types[level] || 'info';
};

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

const selectRoute = (routeId) => {
  selectedRoute.value = routeId;
};
</script>

<style scoped>
.route-planner {
  color: white;
}

.planner-header {
  margin-bottom: 24px;
}

.planner-header h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
}

.planner-header p {
  margin: 0;
  opacity: 0.7;
  font-size: 14px;
}

.routes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.route-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 20px;
  border: 2px solid rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.route-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.12);
}

.route-card.selected {
  border-color: #67c23a;
  background: rgba(103, 194, 58, 0.15);
  box-shadow: 0 0 20px rgba(103, 194, 58, 0.3);
}

.route-card.difficulty-1 { border-top: 3px solid #67c23a; }
.route-card.difficulty-2 { border-top: 3px solid #e6a23c; }
.route-card.difficulty-3 { border-top: 3px solid #f56c6c; }
.route-card.difficulty-4 { border-top: 3px solid #ff0000; }
.route-card.difficulty-5 { border-top: 3px solid #9c27b0; }

.route-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.route-icon {
  font-size: 36px;
}

.route-title h4 {
  margin: 0 0 6px 0;
  font-size: 18px;
}

.route-info {
  display: flex;
  gap: 20px;
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex: 1;
  background: rgba(0, 0, 0, 0.2);
  padding: 10px;
  border-radius: 8px;
}

.info-icon {
  font-size: 20px;
}

.info-label {
  font-size: 11px;
  opacity: 0.7;
}

.info-value {
  font-size: 14px;
  font-weight: bold;
}

.route-section {
  margin-bottom: 16px;
}

.section-title {
  font-size: 13px;
  opacity: 0.8;
  margin-bottom: 8px;
  font-weight: 500;
}

.rewards-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.reward-item {
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(103, 194, 58, 0.2);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
}

.reward-icon {
  font-size: 14px;
}

.reward-value {
  color: #67c23a;
  font-weight: bold;
}

.risks-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.route-footer {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  text-align: center;
}

.route-detail {
  margin-top: 24px;
}

.detail-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.detail-card h4 {
  margin: 0 0 20px 0;
  font-size: 18px;
}

.detail-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.detail-label {
  font-size: 12px;
  opacity: 0.7;
}

.detail-value {
  font-size: 16px;
  font-weight: bold;
}

.tip-box {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 16px;
  background: rgba(64, 158, 255, 0.15);
  border-radius: 8px;
  border-left: 4px solid #409eff;
  font-size: 13px;
  opacity: 0.9;
}

.tip-box .tip-icon {
  font-size: 18px;
  flex-shrink: 0;
  margin-top: 1px;
}
</style>
