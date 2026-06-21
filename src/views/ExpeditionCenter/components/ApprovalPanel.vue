<template>
  <div class="approval-panel">
    <div class="panel-header">
      <h3>✅ 出发审批</h3>
      <p>审核远征计划，确保准备充分后再出发</p>
    </div>

    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane name="pending">
        <template #label>
          <span>待审批 ({{ pendingList.length }})</span>
        </template>
        
        <div v-if="pendingList.length === 0" class="empty-state">
          <div class="empty-icon">📭</div>
          <p>暂无待审批的远征队伍</p>
        </div>
        
        <div v-else class="approval-list">
          <div v-for="team in pendingList" :key="team.id" class="approval-card">
            <div class="card-header">
              <div class="team-title">
                <span class="team-icon">🎯</span>
                <span class="team-name">{{ team.name }}</span>
                <el-tag type="warning" size="small">待审批</el-tag>
              </div>
              <div class="create-time">
                提交时间: {{ team.createTime }}
              </div>
            </div>

            <div class="card-body">
              <div class="detail-section">
                <h5>👥 队员配置 ({{ team.members.length }}人)</h5>
                <div class="members-row">
                  <div v-for="memberId in team.members" :key="memberId" class="member-tag">
                    <span class="avatar">{{ getMemberById(memberId)?.avatar }}</span>
                    <span class="name">{{ getMemberById(memberId)?.name }}</span>
                  </div>
                </div>
              </div>

              <div class="detail-section">
                <h5>🗺️ 路线信息</h5>
                <div class="route-info">
                  <span class="route-icon">{{ getRouteById(team.routeId)?.icon }}</span>
                  <span class="route-name">{{ getRouteById(team.routeId)?.name }}</span>
                  <el-tag size="small" :type="getDifficultyTagType(getRouteById(team.routeId)?.difficulty)">
                    {{ getDifficultyText(getRouteById(team.routeId)?.difficulty) }}
                  </el-tag>
                  <span class="route-detail">{{ getRouteById(team.routeId)?.distance }}km · {{ getRouteById(team.routeId)?.duration }}天</span>
                </div>
              </div>

              <div class="detail-section">
                <h5>🎒 补给方案</h5>
                <div class="supply-info">
                  <span class="supply-name">{{ getSupplyPlanById(team.supplyId)?.name }}</span>
                  <span class="supply-desc">{{ getSupplyPlanById(team.supplyId)?.description }}</span>
                </div>
                <div class="supply-stats">
                  <span>🍖 {{ getSupplyPlanById(team.supplyId)?.food }}</span>
                  <span>💧 {{ getSupplyPlanById(team.supplyId)?.water }}</span>
                  <span>💊 {{ getSupplyPlanById(team.supplyId)?.medicine }}</span>
                  <span>🔧 {{ getSupplyPlanById(team.supplyId)?.tools }}</span>
                </div>
              </div>

              <div class="risk-assessment">
                <h5>⚠️ 风险评估</h5>
                <div class="risk-bar">
                  <div class="risk-level" :style="{ width: calculateRisk(team) + '%' }"></div>
                </div>
                <div class="risk-text">
                  综合风险等级: 
                  <el-tag :type="getRiskTagType(calculateRisk(team))" size="small">
                    {{ getRiskLevel(calculateRisk(team)) }}
                  </el-tag>
                </div>
              </div>
            </div>

            <div class="card-actions">
              <el-button type="danger" size="small" @click="showRejectDialog(team)">
                驳回
              </el-button>
              <el-button type="success" size="small" @click="approveTeam(team.id)">
                通过审批
              </el-button>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane name="approved">
        <template #label>
          <span>已通过 ({{ approvedList.length }})</span>
        </template>
        
        <div v-if="approvedList.length === 0" class="empty-state">
          <div class="empty-icon">✅</div>
          <p>暂无已通过的审批</p>
        </div>
        
        <div v-else class="approval-list">
          <div v-for="team in approvedList" :key="team.id" class="approval-card approved">
            <div class="card-header">
              <div class="team-title">
                <span class="team-icon">🎯</span>
                <span class="team-name">{{ team.name }}</span>
                <el-tag type="success" size="small">已通过</el-tag>
              </div>
            </div>
            
            <div class="card-footer">
              <el-button v-if="team.status === 'draft'" type="primary" size="small" @click="startExpedition(team.id)">
                立即出发
              </el-button>
              <el-tag v-else type="primary" size="small">
                {{ getStatusText(team.status) }}
              </el-tag>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane name="rejected">
        <template #label>
          <span>已驳回 ({{ rejectedList.length }})</span>
        </template>
        
        <div v-if="rejectedList.length === 0" class="empty-state">
          <div class="empty-icon">❌</div>
          <p>暂无被驳回的审批</p>
        </div>
        
        <div v-else class="approval-list">
          <div v-for="team in rejectedList" :key="team.id" class="approval-card rejected">
            <div class="card-header">
              <div class="team-title">
                <span class="team-icon">🎯</span>
                <span class="team-name">{{ team.name }}</span>
                <el-tag type="danger" size="small">已驳回</el-tag>
              </div>
            </div>
            
            <div class="reject-reason">
              <strong>驳回原因:</strong> {{ team.rejectReason || '暂无说明' }}
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="rejectDialogVisible" title="驳回申请" width="400px">
      <el-form :model="rejectForm" label-width="80px">
        <el-form-item label="驳回原因">
          <el-input 
            v-model="rejectForm.reason" 
            type="textarea" 
            :rows="4" 
            placeholder="请输入驳回原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认驳回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useExpeditionStore } from '../../../store';

const expeditionStore = useExpeditionStore();
const activeTab = ref('pending');
const rejectDialogVisible = ref(false);
const currentRejectTeam = ref(null);
const rejectForm = ref({ reason: '' });

const pendingList = computed(() => 
  expeditionStore.expeditionTeams.filter(t => t.approvalStatus === 'pending' && t.status === 'draft')
);

const approvedList = computed(() => 
  expeditionStore.expeditionTeams.filter(t => t.approvalStatus === 'approved')
);

const rejectedList = computed(() => 
  expeditionStore.expeditionTeams.filter(t => t.approvalStatus === 'rejected')
);

const getMemberById = (id) => expeditionStore.getMemberById(id);
const getRouteById = (id) => expeditionStore.getRouteById(id);
const getSupplyPlanById = (id) => expeditionStore.getSupplyPlanById(id);

const getDifficultyText = (level) => {
  const levels = ['', '简单', '普通', '困难', '极难', '噩梦'];
  return levels[level] || level;
};

const getDifficultyTagType = (level) => {
  const types = ['', 'success', 'warning', 'danger', 'danger', 'danger'];
  return types[level] || 'info';
};

const getStatusText = (status) => {
  const map = {
    draft: '准备中',
    ongoing: '进行中',
    completed: '已完成',
    failed: '失败'
  };
  return map[status] || status;
};

const calculateRisk = (team) => {
  const route = getRouteById(team.routeId);
  const supply = getSupplyPlanById(team.supplyId);
  if (!route || !supply) return 50;
  
  let risk = route.difficulty * 15;
  
  if (team.members.length < 2) risk += 15;
  if (team.members.length >= 4) risk -= 10;
  
  if (supply.capacity === 'light' && route.duration > 2) risk += 20;
  if (supply.capacity === 'heavy') risk -= 15;
  
  return Math.min(100, Math.max(10, risk));
};

const getRiskLevel = (risk) => {
  if (risk < 30) return '低风险';
  if (risk < 60) return '中风险';
  if (risk < 80) return '高风险';
  return '极高风险';
};

const getRiskTagType = (risk) => {
  if (risk < 30) return 'success';
  if (risk < 60) return 'warning';
  return 'danger';
};

const approveTeam = (teamId) => {
  ElMessageBox.confirm(
    '确定通过这支队伍的远征申请吗？',
    '审批通过',
    {
      confirmButtonText: '通过',
      cancelButtonText: '取消',
      type: 'success'
    }
  ).then(() => {
    expeditionStore.approveExpedition(teamId);
    ElMessage.success('审批已通过');
  }).catch(() => {});
};

const showRejectDialog = (team) => {
  currentRejectTeam.value = team;
  rejectForm.value.reason = '';
  rejectDialogVisible.value = true;
};

const confirmReject = () => {
  if (!rejectForm.value.reason.trim()) {
    ElMessage.warning('请输入驳回原因');
    return;
  }
  
  expeditionStore.rejectExpedition(currentRejectTeam.value.id, rejectForm.value.reason);
  rejectDialogVisible.value = false;
  ElMessage.info('已驳回申请');
};

const startExpedition = (teamId) => {
  ElMessageBox.confirm(
    '确定要开始远征吗？一旦出发将无法撤回。',
    '开始远征',
    {
      confirmButtonText: '出发！',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    expeditionStore.startExpedition(teamId);
    ElMessage.success('远征队伍已出发！');
  }).catch(() => {});
};
</script>

<style scoped>
.approval-panel {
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

.approval-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.approval-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.approval-card.approved {
  border-left: 4px solid #67c23a;
}

.approval-card.rejected {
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

.team-title {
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

.create-time {
  font-size: 12px;
  opacity: 0.7;
}

.card-body {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.detail-section h5 {
  margin: 0 0 10px 0;
  font-size: 14px;
  opacity: 0.9;
}

.members-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.member-tag {
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(255, 255, 255, 0.1);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
}

.avatar {
  font-size: 14px;
}

.route-info {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.route-icon {
  font-size: 20px;
}

.route-name {
  font-weight: 500;
}

.route-detail {
  font-size: 12px;
  opacity: 0.7;
}

.supply-info {
  margin-bottom: 8px;
}

.supply-name {
  font-weight: 500;
  display: block;
  margin-bottom: 2px;
}

.supply-desc {
  font-size: 12px;
  opacity: 0.7;
}

.supply-stats {
  display: flex;
  gap: 12px;
  font-size: 12px;
  opacity: 0.9;
}

.risk-assessment {
  grid-column: span 2;
}

.risk-bar {
  height: 8px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.risk-level {
  height: 100%;
  background: linear-gradient(90deg, #67c23a, #e6a23c, #f56c6c);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.risk-text {
  font-size: 13px;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.card-footer {
  text-align: right;
}

.reject-reason {
  padding: 12px;
  background: rgba(245, 108, 108, 0.1);
  border-radius: 8px;
  font-size: 13px;
}

@media (max-width: 768px) {
  .card-body {
    grid-template-columns: 1fr;
  }
  
  .risk-assessment {
    grid-column: span 1;
  }
}
</style>
