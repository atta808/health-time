import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import useHealthStore from "../store/useHealthStore";
import { generateDailyReview } from "../services/deepseekAccountability";

export default function TimeTableScreen() {
  const [reviewData, setReviewData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    dailyTimetable,
    addTimetableItem,
    updateTimetableItem,
    deleteTimetableItem,
    resetDailyHabits
  } = useHealthStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formTime, setFormTime] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formType, setFormType] = useState("focus"); // 'focus', 'recovery', 'admin'
  const [formDesc, setFormDesc] = useState("");

  const handleSync = async () => {
    setIsLoading(true);
    const data = await generateDailyReview();
    setReviewData(data);
    setIsLoading(false);
  };

  const handleReset = () => {
    resetDailyHabits();
    setReviewData(null);
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormTime("");
    setFormTitle("");
    setFormType("focus");
    setFormDesc("");
    setModalVisible(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setFormTime(item.time);
    setFormTitle(item.title);
    setFormType(item.type);
    setFormDesc(item.desc || "");
    setModalVisible(true);
  };

  const validateTime = (timeStr) => {
    // Basic regex for standard HH:MM AM/PM format
    const timeRegex = /^(0[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/i;
    return timeRegex.test(timeStr);
  };

  const handleSave = () => {
    if (!formTime || !formTitle || !formType) {
      alert("Please fill all required fields.");
      return;
    }

    if (!validateTime(formTime)) {
      alert("Invalid Time format. Please use HH:MM AM/PM (e.g. 08:00 AM)");
      return;
    }

    const newItem = {
      id: editingId || Date.now().toString(),
      time: formTime,
      title: formTitle,
      type: formType,
      desc: formDesc,
    };

    if (editingId) {
      updateTimetableItem(newItem);
    } else {
      addTimetableItem(newItem);
    }
    setModalVisible(false);
  };

  const renderItem = ({ item }) => {
    let borderStyle = styles.cardRecovery;
    if (item.type === "focus") borderStyle = styles.cardFocus;
    if (item.type === "admin") borderStyle = styles.cardAdmin;

    return (
      <View style={[styles.card, borderStyle]}>
        <View style={styles.cardContent}>
          <Text style={styles.timeText}>{item.time}</Text>
          <Text style={styles.titleText}>{item.title}</Text>
          {item.desc ? <Text style={styles.descText}>{item.desc}</Text> : null}
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity onPress={() => openEditModal(item)} style={styles.actionIcon}>
            <Ionicons name="pencil" size={20} color="#1A73E8" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => deleteTimetableItem(item.id)} style={styles.actionIcon}>
            <Ionicons name="trash" size={20} color="#D32F2F" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderFooter = () => (
    <View style={styles.footerContainer}>
      <TouchableOpacity
        style={styles.syncButton}
        onPress={handleSync}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.syncButtonText}>INITIATE END OF DAY SYNC</Text>
        )}
      </TouchableOpacity>

      {reviewData && (
        <View style={styles.reviewCard}>
          <Text style={styles.reviewTitle}>DAILY ACCOUNTABILITY BRIEFING</Text>
          <Text style={styles.reviewText}>{reviewData}</Text>
        </View>
      )}

      {reviewData && (
        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
          <Text style={styles.resetButtonText}>Complete Day & Reset</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={dailyTimetable}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={
          <Text style={styles.headerTitle}>Daily Time Table</Text>
        }
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={openAddModal}>
        <Ionicons name="add" size={30} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Form Modal */}
      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingId ? 'Edit Item' : 'Add Item'}</Text>

            <Text style={styles.inputLabel}>Time (Required, HH:MM AM/PM)</Text>
            <TextInput
              style={styles.input}
              placeholder="08:00 AM"
              value={formTime}
              onChangeText={setFormTime}
            />

            <Text style={styles.inputLabel}>Title (Required)</Text>
            <TextInput
              style={styles.input}
              placeholder="Deep Work Phase 1"
              value={formTitle}
              onChangeText={setFormTitle}
            />

            <Text style={styles.inputLabel}>Type (Required)</Text>
            <View style={styles.typeSelector}>
              <TouchableOpacity
                style={[styles.typeBtn, formType === 'focus' && styles.typeBtnActiveFocus]}
                onPress={() => setFormType('focus')}
              >
                <Text style={[styles.typeBtnText, formType === 'focus' && styles.typeBtnTextActive]}>Focus</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, formType === 'admin' && styles.typeBtnActiveAdmin]}
                onPress={() => setFormType('admin')}
              >
                <Text style={[styles.typeBtnText, formType === 'admin' && styles.typeBtnTextActive]}>Admin</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, formType === 'recovery' && styles.typeBtnActiveRecovery]}
                onPress={() => setFormType('recovery')}
              >
                <Text style={[styles.typeBtnText, formType === 'recovery' && styles.typeBtnTextActive]}>Recovery</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Description (Optional)</Text>
            <TextInput
              style={[styles.input, { height: 80 }]}
              placeholder="Process 125 files"
              value={formDesc}
              onChangeText={setFormDesc}
              multiline
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F8F9FA" },
  container: { padding: 20, paddingTop: 20, paddingBottom: 100 },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#4A4A4A",
    marginBottom: 24,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    borderLeftWidth: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  cardContent: {
    flex: 1,
    paddingRight: 10,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionIcon: {
    marginLeft: 15,
    padding: 5,
  },
  cardFocus: { borderLeftColor: "#1A73E8" },
  cardAdmin: { borderLeftColor: "#4A4A4A" },
  cardRecovery: { borderLeftColor: "#E0E0E0" },
  timeText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1A73E8",
    marginBottom: 4,
  },
  titleText: { fontSize: 16, fontWeight: "bold", color: "#4A4A4A" },
  descText: { fontSize: 14, color: "#757575", marginTop: 4 },
  footerContainer: { marginTop: 30, alignItems: "center" },
  syncButton: {
    backgroundColor: "#1A73E8",
    width: "100%",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    elevation: 3,
  },
  syncButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 1,
  },
  reviewCard: {
    marginTop: 20,
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#4A4A4A",
    width: "100%",
  },
  reviewTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#4A4A4A",
    marginBottom: 12,
    textAlign: "center",
  },
  reviewText: { fontSize: 15, color: "#4A4A4A", lineHeight: 24 },
  resetButton: {
    marginTop: 20,
    width: "100%",
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#4A4A4A",
    alignItems: "center",
  },
  resetButtonText: { color: "#4A4A4A", fontSize: 16, fontWeight: "bold" },

  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1A73E8',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4A4A4A',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4A4A4A',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#4A4A4A',
    backgroundColor: '#F8F9FA',
  },
  typeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  typeBtnText: {
    color: '#757575',
    fontWeight: 'bold',
  },
  typeBtnActiveFocus: {
    backgroundColor: '#1A73E8',
    borderColor: '#1A73E8',
  },
  typeBtnActiveAdmin: {
    backgroundColor: '#4A4A4A',
    borderColor: '#4A4A4A',
  },
  typeBtnActiveRecovery: {
    backgroundColor: '#E0E0E0', // Using muted background
    borderColor: '#4A4A4A',
  },
  typeBtnTextActive: {
    color: '#FFFFFF', // Admin/Focus will use white
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  cancelBtn: {
    flex: 1,
    padding: 16,
    borderWidth: 1,
    borderColor: '#4A4A4A',
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 8,
  },
  cancelBtnText: {
    color: '#4A4A4A',
    fontWeight: 'bold',
    fontSize: 16,
  },
  saveBtn: {
    flex: 1,
    padding: 16,
    backgroundColor: '#1A73E8',
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  }
});
