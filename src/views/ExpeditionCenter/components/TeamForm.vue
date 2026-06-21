<template>
  <div class="team-form">
    <el-form :model="formData" label-width="80px">
      <el-form-item label="队伍名称">
        <el-input v-model="formData.name" placeholder="请输入队伍名称" />
      </el-form-item>

      <el-form-item label="选择队员">
        <div class="members-selector">
          <div class="available-members">
            <div class="selector-title">可用队员</div>
            <div class="members-list">
              <div
                v-for="member in availableMembers"
                :key="member.id"
                class="member-item"
                :class="{ selected: formData.members.includes(member.id) }"
                @click="toggleMember(member.id)"
              >
                <span class="member-avatar">{{ member.avatar }}</span>
                <div class="member-info">
                  <div class="member-name">{{ member.name }}</div>
                  <div class="member-detail">{{ member.skill }} · Lv.{{ Math.floor(member.level) }}</div>
                </div>
                <div class="member-stats">
                  <span class="stat">❤️ {{ member.health }}</span>
                  <span class="stat">⚡ {{ member.stamina }}</span>
                </div>
                <el-checkbox v-model="formData.members" :value="member.id" class="member-checkbox" />
              </div>
            </div>
          </div>
          
          <div class="selected-members">
            <div class="selector-title">已选队员 ({{ formData.members.length }})</div>
            <div class="selected-list">
              <div
                v-for="memberId in formData.members"
                :key="memberId"
                class="selected-item"
              >
                <span class="member-avatar">{{ getMemberById(memberId)?.avatar }}</span>
                <span class="member-name">{{ getMemberById(memberId)?.name }}</span>
                <el-button type="danger" size="small" text @click="toggleMember(memberId)">
                  ✕
                </el-button>
              </div>
              <div v-if="formData.members.length === 0" class="empty-selected">
                请从左侧选择队员
              </div>
            </div>
          </div>
        </div>
      </el-form-item>

      <el-form-item label="选择路线">
        <el-select v-model="formData.routeId" placeholder="请选择远征路线" style="width: 100%">
          <el-option
            v-for="route in routes"
            :key="route.id"
            :value="route.id"
            :label="route.name"
          >
            <div class="route-option">
              <span class="route-icon">{{ route.icon }}</span>
              <span class="route-name">{{ route.name }}</span>
              <el-tag size="small" :type="getDifficultyTagType(route.difficulty)">
                难度 {{ getDifficultyText(route.difficulty) }}
              </el-tag>
              <span class="route-distance">{{ route.distance }}km</span>
            </div>
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="补给方案">
        <el-radio-group v-model="formData.supplyId">
          <el-radio
            v-for="supply in supplyPlans"
            :key="supply.id"
            :value="supply.id"
          >
            <div class="supply-option">
              <div class="supply-name">{{ supply.name }}</div>
              <div class="supply-desc">{{ supply.description }}</div>
              <div class="supply-details">
                <span>🍖 {{ supply.food }}</span>
                <span>💧 {{ supply.water }}</span>
                <span>💊 {{ supply.medicine }}</span>
                <span>🔧 {{ supply.tools }}</span>
              </div>
            </div>
          </el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>

    <div class="form-actions">
      <el-button @click="$emit('cancel')">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { useExpeditionStore } from '../../../store';

const props = defineProps({
  team: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['save', 'cancel']);
const expeditionStore = useExpeditionStore();

const formData = reactive({
  name: '',
  members: [],
  routeId: null,
  supplyId: null
});

const members = computed(() => expeditionStore.members);
const routes = computed(() => expeditionStore.routes);
const supplyPlans = computed(() => expeditionStore.supplyPlans);
const getMemberById = (id) => expeditionStore.getMemberById(id);

const availableMembers = computed(() => {
  return members.value.filter(m => m.status === 'idle' || formData.members.includes(m.id));
});

const getDifficultyText = (level) => {
  const levels = ['', '简单', '普通', '困难', '极难', '噩梦'];
  return levels[level] || level;
};

const getDifficultyTagType = (level) => {
  const types = ['', 'success', 'warning', 'danger', 'danger', 'danger'];
  return types[level] || 'info';
};

const toggleMember = (memberId) => {
  const index = formData.members.indexOf(memberId);
  if (index === -1) {
    if (formData.members.length < 5) {
      formData.members.push(memberId);
    } else {
      ElMessage.warning('最多只能选择5名队员');
    }
  } else {
    formData.members.splice(index, 1);
  }
};

const handleSave = () => {
  if (!formData.name.trim()) {
    ElMessage.error('请输入队伍名称');
    return;
  }
  if (formData.members.length === 0) {
    ElMessage.error('请选择至少一名队员');
    return;
  }
  if (!formData.routeId) {
    ElMessage.error('请选择远征路线');
    return;
  }
  if (!formData.supplyId) {
    ElMessage.error('请选择补给方案');
    return;
  }
  
  emit('save', { ...formData });
  ElMessage.success('保存成功');
};

onMounted(() => {
  if (props.team) {
    formData.name = props.team.name;
    formData.members = [...props.team.members];
    formData.routeId = props.team.routeId;
    formData.supplyId = props.team.supplyId;
  }
});
</script>

<style scoped>
.team-form {
  color: #333;
}

.members-selector {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  padding: 16px;
  background: #f5f7fa;
}

.selector-title {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 12px;
  color: #606266;
}

.members-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 300px;
  overflow-y: auto;
}

.member-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: white;
  border: 2px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.member-item:hover {
  border-color: #667eea;
  background: #f0f2ff;
}

.member-item.selected {
  border-color: #67c23a;
  background: #f0f9eb;
}

.member-avatar {
  font-size: 28px;
}

.member-info {
  flex: 1;
}

.member-name {
  font-weight: 500;
  font-size: 14px;
}

.member-detail {
  font-size: 12px;
  color: #909399;
}

.member-stats {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 11px;
}

.member-stats .stat {
  color: #909399;
}

.member-checkbox {
  margin-left: auto;
}

.selected-members {
  border-left: 1px solid #dcdfe6;
  padding-left: 20px;
}

.selected-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selected-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  background: #ecf5ff;
  border-radius: 6px;
  border: 1px solid #d9ecff;
}

.selected-item .member-avatar {
  font-size: 20px;
}

.selected-item .member-name {
  flex: 1;
  font-size: 13px;
}

.empty-selected {
  text-align: center;
  color: #c0c4cc;
  font-size: 12px;
  padding: 40px 0;
}

.route-option {
  display: flex;
  align-items: center;
  gap: 10px;
}

.route-icon {
  font-size: 20px;
}

.route-name {
  flex: 1;
}

.route-distance {
  font-size: 12px;
  color: #909399;
}

.supply-option {
  padding: 8px 0;
}

.supply-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.supply-desc {
  font-size: 12px;
  color: #909399;
  margin-bottom: 6px;
}

.supply-details {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #606266;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

@media (max-width: 768px) {
  .members-selector {
    grid-template-columns: 1fr;
  }
  
  .selected-members {
    border-left: none;
    border-top: 1px solid #dcdfe6;
    padding-left: 0;
    padding-top: 16px;
  }
}
</style>
