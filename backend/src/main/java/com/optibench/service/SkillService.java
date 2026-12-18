package com.optibench.service;

import com.optibench.dto.SkillDTO;
import com.optibench.model.Skill;
import com.optibench.repository.SkillRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class SkillService {
    
    private final SkillRepository skillRepository;
    
    public SkillService(SkillRepository skillRepository) {
        this.skillRepository = skillRepository;
    }
    
    public List<SkillDTO> getAllSkills() {
        return skillRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }
    
    public SkillDTO getSkillById(UUID id) {
        Skill skill = skillRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Skill not found"));
        return mapToDTO(skill);
    }
    
    public SkillDTO createSkill(SkillDTO skillDTO) {
        if (skillRepository.findBySkillNameIgnoreCase(skillDTO.getSkillName()).isPresent()) {
            throw new RuntimeException("Skill with this name already exists");
        }
        Skill skill = mapToEntity(skillDTO);
        skill = skillRepository.save(skill);
        return mapToDTO(skill);
    }
    
    public SkillDTO updateSkill(UUID id, SkillDTO skillDTO) {
        Skill existingSkill = skillRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Skill not found"));
        
        existingSkill.setSkillName(skillDTO.getSkillName());
        existingSkill.setCategory(skillDTO.getCategory());
        existingSkill.setAvgTrainingDays(skillDTO.getAvgTrainingDays());
        
        existingSkill = skillRepository.save(existingSkill);
        return mapToDTO(existingSkill);
    }
    
    public void deleteSkill(UUID id) {
        if (!skillRepository.existsById(id)) {
            throw new RuntimeException("Skill not found");
        }
        skillRepository.deleteById(id);
    }
    
    private SkillDTO mapToDTO(Skill skill) {
        return new SkillDTO(
                skill.getId(),
                skill.getSkillName(),
                skill.getCategory(),
                skill.getAvgTrainingDays(),
                skill.getCreatedAt()
        );
    }
    
    private Skill mapToEntity(SkillDTO dto) {
        Skill skill = new Skill();
        skill.setSkillName(dto.getSkillName());
        skill.setCategory(dto.getCategory());
        skill.setAvgTrainingDays(dto.getAvgTrainingDays() != null ? dto.getAvgTrainingDays() : 14);
        return skill;
    }
}
