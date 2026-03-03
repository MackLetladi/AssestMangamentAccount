package com.example.assestmangamentaccount.service;

import com.example.assestmangamentaccount.enums.GrnStatus;
import com.example.assestmangamentaccount.enums.MovementType;
import com.example.assestmangamentaccount.exception.ResourceNotFoundException;
import com.example.assestmangamentaccount.model.GoodsReceivedNote;
import com.example.assestmangamentaccount.model.GrnDetail;
import com.example.assestmangamentaccount.repository.GoodsReceivedNoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class GoodsReceivedNoteService {

    private final GoodsReceivedNoteRepository grnRepository;
    private final DocumentSequenceService documentSequenceService;
    private final StockService stockService;

    public List<GoodsReceivedNote> findAll() {
        return grnRepository.findAll();
    }

    public GoodsReceivedNote findById(Long id) {
        return grnRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("GoodsReceivedNote", id));
    }

    public List<GoodsReceivedNote> findByPurchaseOrder(Long poId) {
        return grnRepository.findByPurchaseOrderId(poId);
    }

    public GoodsReceivedNote create(GoodsReceivedNote grn) {
        grn.setGrnNumber(documentSequenceService.generateNumber("GRN", "GRN"));
        if (grn.getStatus() == null) {
            grn.setStatus(GrnStatus.PENDING);
        }
        return grnRepository.save(grn);
    }

    public GoodsReceivedNote accept(Long id) {
        GoodsReceivedNote grn = findById(id);
        grn.setStatus(GrnStatus.ACCEPTED);
        GoodsReceivedNote saved = grnRepository.save(grn);

        for (GrnDetail detail : grn.getDetails()) {
            stockService.addMovement(
                    detail.getProduct().getId(),
                    grn.getWarehouse().getId(),
                    MovementType.RECEIPT,
                    detail.getQuantityReceived(),
                    "GRN",
                    grn.getId(),
                    grn.getEmployee(),
                    "GRN " + grn.getGrnNumber() + " accepted"
            );
        }

        return saved;
    }

    public GoodsReceivedNote update(Long id, GoodsReceivedNote updated) {
        GoodsReceivedNote existing = findById(id);
        existing.setReceivedDate(updated.getReceivedDate());
        existing.setStatus(updated.getStatus());
        existing.setNotes(updated.getNotes());
        return grnRepository.save(existing);
    }

    public void delete(Long id) {
        grnRepository.deleteById(id);
    }
}
