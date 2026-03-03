package com.example.assestmangamentaccount.repository;

import com.example.assestmangamentaccount.model.GrnDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GrnDetailRepository extends JpaRepository<GrnDetail, Long> {
    List<GrnDetail> findByGoodsReceivedNoteId(Long grnId);
}
