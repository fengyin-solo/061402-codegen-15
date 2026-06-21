<template>
  <div class="supply-manager">
    <div class="manager-header">
      <h3>🎒 补给方案</h3>
      <p>根据远征难度和时长，选择合适的补给配置</p>
    </div>

    <div class="supply-plans">
      <div 
        v-for="plan in supplyPlans" 
        :key="plan.id" 
        class="supply-card"
        :class="[plan.capacity, { selected: selectedPlan === plan.id }]"
        @click="selectPlan(plan.id)"
      >
        <div class="supply-header">
          <span class="supply-icon">{{ getCapacityIcon(plan.capacity) }}</span>
          <h4>{{ plan.name }}</h4>
          <el-tag :type="getCapacityTagType(plan.capacity)" size="small">
            {{ getCapacityText(plan.capacity) }}
          </el-tag>
        </div>

        <p class="supply-desc">{{ plan.description }}</p>

        <div class="supply-stats">
          <div class="supply-item">
            <span class="item-icon">🍖</span>
            <span class="item-label">食物</span>
            <span class="item-value">{{ plan.food }}</span>
          </div>
          <div class="supply-item">
            <span class="item-icon">💧</span>
            <span class="item-label">淡水</span>
            <span class="item-value">{{ plan.water }}</span>
          </div>
          <div class="supply-item">
            <span class="item-icon">💊</span>
            <span class="item-label">药品</span>
            <span class="item-value">{{ plan.medicine }}</span>
          </div>
          <div class="supply-item">
            <span class="item-icon">🔧</span>
            <span class="item-label">工具</span>
            <span class="item-value">{{ plan.tools }}</span>
          </div>
        </div>

        <div class="supply-footer">
          <el-button 
            v-if="selectedPlan !== plan.id"
            type="primary" 
            size="small" 
            @click.stop="selectPlan(plan.id)"
          >
            选择方案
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

    <div class="supply-tips">
      <h4>💡 补给选择建议</h4>
      <div class="tips-grid">
        <div class="tip-item">
          <span class="tip-icon">🌱</span>
          <div class="tip-content">
            <h5>短途远征</h5>
            <p>1天以内的短途任务，建议选择轻装简行方案，减轻负重提高效率。</p>
          </div>
        </div>
        <div class="tip-item">
          <span class="tip-icon">🌿</span>
          <div class="tip-content">
            <h5>中程远征</h5>
            <p>2-3天的中程任务，标准配置是最均衡的选择，应对大多数情况。</p>
          </div>
        </div>
        <div class="tip-item">
          <span class="tip-icon">🌳</span>
          <div class="tip-content">
            <h5>长途远征</h5>
            <p>4天以上的长途任务，务必选择重装远征方案，确保物资充足。</p>
          </div>
        </div>
        <div class="tip-item">
          <span class="tip-icon">⚠️</span>
          <div class="tip-content">
            <h5>高难度路线</h5>
            <p>困难及以上难度的路线，建议升级补给等级，增加药品和工具携带量。</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useExpeditionStore } from '../../../store';

const expeditionStore = useExpeditionStore();
const selectedPlan = ref(null);

const supplyPlans = computed(() => expeditionStore.supplyPlans);

const getCapacityText = (capacity) => {
  const map = {
    light: '轻型',
    medium: '中型',
    heavy: '重型'
  };
  return map[capacity] || capacity;
};

const getCapacityTagType = (capacity) => {
  const map = {
    light: 'success',
    medium: 'warning',
    heavy: 'danger'
  };
  return map[capacity] || 'info';
};

const getCapacityIcon = (capacity) => {
  const map = {
    light: '🎒',
    medium: '🧳',
    heavy: '📦'
  };
  return map[capacity] || '🎒';
};

const selectPlan = (planId) => {
  selectedPlan.value = planId;
};
</script>

<style scoped>
.supply-manager {
  color: white;
}

.manager-header {
  margin-bottom: 24px;
}

.manager-header h3 {
  margin: 0 0 8px 0;
  font-size: 20px;
}

.manager-header p {
  margin: 0;
  opacity: 0.7;
  font-size: 14px;
}

.supply-plans {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

.supply-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 24px;
  border: 2px solid rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.supply-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.12);
}

.supply-card.selected {
  border-color: #67c23a;
  background: rgba(103, 194, 58, 0.15);
  box-shadow: 0 0 20px rgba(103, 194, 58, 0.3);
}

.supply-card.light { border-top: 3px solid #67c23a; }
.supply-card.medium { border-top: 3px solid #e6a23c; }
.supply-card.heavy { border-top: 3px solid #f56c6c; }

.supply-header {
  text-align: center;
  margin-bottom: 12px;
}

.supply-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 12px;
}

.supply-header h4 {
  margin: 0 0 8px 0;
  font-size: 20px;
}

.supply-desc {
  text-align: center;
  font-size: 13px;
  opacity: 0.7;
  margin: 0 0 20px 0;
}

.supply-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.supply-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.item-icon {
  font-size: 20px;
}

.item-label {
  flex: 1;
  font-size: 12px;
  opacity: 0.8;
}

.item-value {
  font-size: 16px;
  font-weight: bold;
  color: #67c23a;
}

.supply-footer {
  margin-top: auto;
  text-align: center;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.supply-tips {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.supply-tips h4 {
  margin: 0 0 20px 0;
  font-size: 16px;
}

.tips-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.tip-item {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.tip-icon {
  font-size: 28px;
  flex-shrink: 0;
}

.tip-content h5 {
  margin: 0 0 6px 0;
  font-size: 14px;
}

.tip-content p {
  margin: 0;
  font-size: 12px;
  opacity: 0.7;
  line-height: 1.5;
}
</style>
